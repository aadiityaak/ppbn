package bmkg

import (
	"context"
	"crypto/sha1"
	"encoding/hex"
	"encoding/json/v2"
	"fmt"
	"strconv"
	"strings"
	"time"
	"unicode"

	"go.laravel.com/db"
	"go.laravel.com/httpclient"
	"go.laravel.com/model"

	"app/models"
)

// Client reads BMKG's public earthquake feeds.
type Client struct {
	BaseURL   string
	UserAgent string
}

type quakeFeed struct {
	InfoGempa infoGempa `json:"Infogempa"`
}

type infoGempa struct {
	Gempa quakeList `json:"gempa"`
}

// quakeList handles both a single object and a list of objects in the feed.
type quakeList []quake

func (l *quakeList) UnmarshalJSON(data []byte) error {
	trimmed := strings.TrimSpace(string(data))
	if strings.HasPrefix(trimmed, "[") {
		var list []quake
		if err := json.Unmarshal(data, &list); err != nil {
			return err
		}
		*l = list

		return nil
	}

	var single quake
	if err := json.Unmarshal(data, &single); err != nil {
		return err
	}
	*l = []quake{single}

	return nil
}

type quake struct {
	DateTime    string `json:"DateTime"`
	Coordinates string `json:"Coordinates"`
	Magnitude   string `json:"Magnitude"`
	Depth       string `json:"Kedalaman"`
	Region      string `json:"Wilayah"`
	Potential   string `json:"Potensi"`
	Felt        string `json:"Dirasakan"`
	ShakeMap    string `json:"Shakemap"`
}

type Feed struct {
	Latest []models.BMKGEvent
	Felt   []models.BMKGEvent
	Recent []models.BMKGEvent
}

// Latest fetches the newest, most-felt, and most-recent significant quakes.
func (c *Client) Latest(ctx context.Context) (Feed, error) {
	var feed Feed

	kinds := []struct {
		kind  string
		path  string
		dst   *[]models.BMKGEvent
		limit int
	}{
		{"gempa_terkini", "/DataMKG/TEWS/autogempa.json", &feed.Latest, 1},
		{"gempa_dirasakan", "/DataMKG/TEWS/gempadirasakan.json", &feed.Felt, 15},
		{"gempa_signifikan", "/DataMKG/TEWS/gempaterkini.json", &feed.Recent, 15},
	}

	for _, source := range kinds {
		events, err := c.fetch(ctx, source.kind, source.path, source.limit)
		if err != nil {
			return Feed{}, err
		}
		*source.dst = events
	}

	return feed, nil
}

// Sync stores the latest feeds in the database.
func (c *Client) Sync(ctx context.Context) (int, error) {
	feed, err := c.Latest(ctx)
	if err != nil {
		return 0, err
	}

	events := append(append(feed.Latest, feed.Felt...), feed.Recent...)
	if len(events) == 0 {
		return 0, nil
	}

	_, err = model.Upsert(ctx, events, []string{"external_id"},
		"kind", "magnitude", "depth_km", "latitude", "longitude", "region",
		"tsunami_potential", "felt", "occurred_at", "raw", "fetched_at", "updated_at",
	)
	if err != nil {
		return 0, err
	}

	return len(events), nil
}

func (c *Client) fetch(ctx context.Context, kind, path string, limit int) ([]models.BMKGEvent, error) {
	res, err := httpclient.AcceptJSON().
		Header("User-Agent", c.UserAgent).
		Timeout(20*time.Second).
		Get(ctx, c.BaseURL+path)
	if err != nil {
		return nil, fmt.Errorf("bmkg: %w", err)
	}
	if err := res.EnsureSuccessful(); err != nil {
		return nil, fmt.Errorf("bmkg: %w", err)
	}

	payload, err := res.JSON[quakeFeed]()
	if err != nil {
		return nil, fmt.Errorf("bmkg: decoding %s: %w", kind, err)
	}

	now := time.Now().UTC()
	events := make([]models.BMKGEvent, 0, len(payload.InfoGempa.Gempa))
	for i, q := range payload.InfoGempa.Gempa {
		if i >= limit {
			break
		}
		event, ok := parseQuake(kind, q, now)
		if ok {
			events = append(events, event)
		}
	}

	return events, nil
}

func parseQuake(kind string, q quake, now time.Time) (models.BMKGEvent, bool) {
	lat, lon, ok := parseCoordinates(q.Coordinates)
	if !ok {
		return models.BMKGEvent{}, false
	}

	occurredAt, err := time.Parse(time.RFC3339, q.DateTime)
	if err != nil {
		return models.BMKGEvent{}, false
	}

	magnitude, _ := strconv.ParseFloat(strings.TrimSpace(q.Magnitude), 64)
	depth := parseDepth(q.Depth)
	externalID := hashID(kind, q.DateTime, q.Coordinates, q.Magnitude)

	return models.BMKGEvent{
		Kind:             kind,
		ExternalID:       externalID,
		Magnitude:        magnitude,
		DepthKM:          depth,
		Latitude:         lat,
		Longitude:        lon,
		Region:           normalizeRegion(q.Region),
		TsunamiPotential: q.Potential,
		Felt:             q.Felt,
		OccurredAt:       occurredAt,
		Raw: db.NewJSON(map[string]any{
			"date_time": q.DateTime, "coordinates": q.Coordinates,
			"magnitude": q.Magnitude, "depth": q.Depth, "region": q.Region,
			"potential": q.Potential, "felt": q.Felt, "shakemap": q.ShakeMap,
		}),
		FetchedAt: now,
		CreatedAt: now,
		UpdatedAt: now,
	}, true
}

func normalizeRegion(value string) string {
	var out strings.Builder
	out.Grow(len(value) + 4)

	previousLower := false
	for _, r := range value {
		if previousLower && unicode.IsUpper(r) {
			out.WriteByte(' ')
		}
		out.WriteRune(r)
		previousLower = unicode.IsLower(r)
	}

	return out.String()
}

func parseCoordinates(value string) (float64, float64, bool) {
	parts := strings.Split(value, ",")
	if len(parts) != 2 {
		return 0, 0, false
	}

	lat, err := strconv.ParseFloat(strings.TrimSpace(parts[0]), 64)
	if err != nil {
		return 0, 0, false
	}
	lon, err := strconv.ParseFloat(strings.TrimSpace(parts[1]), 64)
	if err != nil {
		return 0, 0, false
	}

	return lat, lon, true
}

func parseDepth(value string) float64 {
	fields := strings.Fields(value)
	if len(fields) == 0 {
		return 0
	}

	depth, _ := strconv.ParseFloat(fields[0], 64)

	return depth
}

func hashID(parts ...string) string {
	sum := sha1.Sum([]byte(strings.Join(parts, "|")))

	return hex.EncodeToString(sum[:8])
}
