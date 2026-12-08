package ai

import (
	"context"
	"encoding/json/v2"
	"fmt"
	"strings"
	"time"

	"go.laravel.com/httpclient"
)

// Client optionally upgrades the deterministic response plan with a language model.
// Without an API key it stays disabled and the rule engine remains authoritative.
type Client struct {
	BaseURL string
	APIKey  string
	Model   string
	Timeout time.Duration
}

type Suggestion struct {
	Summary   string   `json:"summary"`
	Immediate []string `json:"immediate_actions"`
	ShortTerm []string `json:"short_term_actions"`
}

type chatRequest struct {
	Model          string        `json:"model"`
	Messages       []chatMessage `json:"messages"`
	Temperature    float64       `json:"temperature"`
	ResponseFormat struct {
		Type string `json:"type"`
	} `json:"response_format"`
}

type chatMessage struct {
	Role    string `json:"role"`
	Content string `json:"content"`
}

type chatResponse struct {
	Choices []struct {
		Message struct {
			Content string `json:"content"`
		} `json:"message"`
	} `json:"choices"`
}

func (c *Client) Enabled() bool {
	return strings.TrimSpace(c.APIKey) != ""
}

// Suggest asks the configured model for a sharper, evidence-linked response plan.
func (c *Client) Suggest(ctx context.Context, prompt string) (Suggestion, error) {
	if !c.Enabled() {
		return Suggestion{}, fmt.Errorf("ai: no API key configured")
	}

	request := chatRequest{
		Model:       c.Model,
		Temperature: 0.2,
		Messages: []chatMessage{
			{Role: "system", Content: "Anda analis kebencanaan nasional Indonesia. Jawab ringkas, operasional, dan dalam Bahasa Indonesia. Balas hanya JSON dengan kunci summary, immediate_actions, short_term_actions."},
			{Role: "user", Content: prompt},
		},
	}
	request.ResponseFormat.Type = "json_object"

	res, err := httpclient.AcceptJSON().
		Header("Authorization", "Bearer "+c.APIKey).
		JSON(request).
		Timeout(c.Timeout).
		Post(ctx, strings.TrimRight(c.BaseURL, "/")+"/chat/completions")
	if err != nil {
		return Suggestion{}, err
	}
	if err := res.EnsureSuccessful(); err != nil {
		return Suggestion{}, err
	}

	payload, err := res.JSON[chatResponse]()
	if err != nil {
		return Suggestion{}, err
	}
	if len(payload.Choices) == 0 {
		return Suggestion{}, fmt.Errorf("ai: empty completion")
	}

	var suggestion Suggestion
	if err := json.Unmarshal([]byte(payload.Choices[0].Message.Content), &suggestion); err != nil {
		return Suggestion{}, err
	}

	return suggestion, nil
}
