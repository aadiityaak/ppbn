package services

import (
	"context"
	"time"

	laravel "go.laravel.com"
	"go.laravel.com/config"

	"app/ai"
	"app/bmkg"
	"app/petabencana"
	"app/risk"
)

type Services struct {
	Petabencana *petabencana.Client
	BMKG        *bmkg.Client
	Risk        *risk.Engine
}

func New(env *config.Env, _ *laravel.App) Services {
	userAgent := env.String("FEED_USER_AGENT", "PemetaanBencanaNasional/1.0 (+https://petabencana.id)")

	return Services{
		Petabencana: &petabencana.Client{
			BaseURL:   env.String("PETABENCANA_URL", "https://api.petabencana.id"),
			UserAgent: userAgent,
		},
		BMKG: &bmkg.Client{
			BaseURL:   env.String("BMKG_URL", "https://data.bmkg.go.id"),
			UserAgent: userAgent,
		},
		Risk: &risk.Engine{
			AI: &ai.Client{
				BaseURL: env.String("AI_BASE_URL", "https://api.openai.com/v1"),
				APIKey:  env.String("AI_API_KEY", ""),
				Model:   env.String("AI_MODEL", "gpt-4o-mini"),
				Timeout: time.Duration(env.Int("AI_TIMEOUT", 30)) * time.Second,
			},
		},
	}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}
