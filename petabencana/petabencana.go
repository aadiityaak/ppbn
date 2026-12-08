package petabencana

import (
	"context"
	"fmt"
	"strconv"
	"strings"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/httpclient"
	"go.laravel.com/model"

	"app/models"
	"app/support/geo"
)

// Client reads citizen reports from the PetaBencana.id public API.
type Client struct {
	BaseURL   string
	UserAgent string
}

type featureCollection struct {
	StatusCode int           `json:"statusCode"`
	Result     featureResult `json:"result"`
}

type featureResult struct {
	Type     string    `json:"type"`
	Features []feature `json:"features"`
}

type feature struct {
	Geometry   *geometry  `json:"geometry"`
	Properties properties `json:"properties"`
}

type geometry struct {
	Type        string    `json:"type"`
	Coordinates []float64 `json:"coordinates"`
}

type properties struct {
	PKey         string  `json:"pkey"`
	CreatedAt    string  `json:"created_at"`
	Source       string  `json:"source"`
	Status       string  `json:"status"`
	URL          *string `json:"url"`
	ImageURL     *string `json:"image_url"`
	DisasterType string  `json:"disaster_type"`
	Title        string  `json:"title"`
	Text         string  `json:"text"`
}

// Sync stores the reports of the requested window and returns how many were read.
func (c *Client) Sync(ctx context.Context, timePeriod int, disaster string) (int, error) {
	req := httpclient.AcceptJSON().
		Header("User-Agent", c.UserAgent).
		QueryParam("geoformat", "geojson").
		QueryParam("timeperiod", strconv.Itoa(timePeriod))
	if disaster != "" {
		req = req.QueryParam("disaster", disaster)
	}

	res, err := req.Timeout(20*time.Second).Get(ctx, c.BaseURL+"/reports")
	if err != nil {
		return 0, fmt.Errorf("petabencana: %w", err)
	}
	if err := res.EnsureSuccessful(); err != nil {
		return 0, fmt.Errorf("petabencana: %w", err)
	}

	payload, err := res.JSON[featureCollection]()
	if err != nil {
		return 0, fmt.Errorf("petabencana: decoding reports: %w", err)
	}

	provinces, err := model.Query[models.Province]().Get(ctx)
	if err != nil {
		return 0, err
	}

	now := time.Now().UTC()
	reports := make([]models.CitizenReport, 0, len(payload.Result.Features))
	for _, f := range payload.Result.Features {
		if f.Geometry == nil || len(f.Geometry.Coordinates) < 2 || f.Properties.PKey == "" {
			continue
		}

		lat, lon := f.Geometry.Coordinates[1], f.Geometry.Coordinates[0]
		reportedAt, err := time.Parse(time.RFC3339, f.Properties.CreatedAt)
		if err != nil {
			reportedAt = now
		}

		title := strings.TrimSpace(f.Properties.Title)
		if title == "" {
			title = headline(f.Properties.Text)
		}

		report := models.CitizenReport{
			ExternalID:   f.Properties.PKey,
			ReportType:   normalizeType(f.Properties.DisasterType),
			Title:        title,
			Text:         f.Properties.Text,
			Latitude:     lat,
			Longitude:    lon,
			ReportStatus: f.Properties.Status,
			Source:       f.Properties.Source,
			ImageURL:     f.Properties.ImageURL,
			ProvinceID:   nearestProvince(provinces, lat, lon),
			ReportedAt:   reportedAt,
			Raw:          db.NewJSON(rawProperties(f.Properties)),
			SyncedAt:     now,
			CreatedAt:    now,
			UpdatedAt:    now,
		}
		reports = append(reports, report)
	}

	if len(reports) == 0 {
		return 0, nil
	}

	_, err = model.Upsert(ctx, reports, []string{"external_id"},
		"report_type", "title", "text", "latitude", "longitude", "report_status",
		"source", "image_url", "province_id", "reported_at", "raw", "synced_at", "updated_at",
	)
	if err != nil {
		return 0, err
	}

	return len(reports), nil
}

func headline(text string) string {
	text = strings.TrimSpace(text)
	runes := []rune(text)
	if len(runes) <= 90 {
		return text
	}

	return strings.TrimSpace(string(runes[:90])) + "…"
}

func normalizeType(value string) string {
	switch value {
	case "":
		return "flood"
	default:
		return value
	}
}

func nearestProvince(provinces []models.Province, lat, lon float64) *int64 {
	var nearest *models.Province
	best := 1e9
	for i := range provinces {
		d := geo.DistanceKM(lat, lon, provinces[i].Latitude, provinces[i].Longitude)
		if d < best {
			best = d
			nearest = &provinces[i]
		}
	}

	if nearest == nil {
		return nil
	}

	return &nearest.ID
}

func rawProperties(p properties) map[string]any {
	return map[string]any{
		"pkey": p.PKey, "created_at": p.CreatedAt, "source": p.Source,
		"status": p.Status, "disaster_type": p.DisasterType, "title": p.Title,
		"text": p.Text, "url": p.URL, "image_url": p.ImageURL,
	}
}
