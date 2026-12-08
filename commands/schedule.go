package commands

import (
	"context"

	"go.laravel.com/schedule"
)

func Schedule(ctx context.Context, s *schedule.Schedule) {
	s.Command("bmkg:sync").EveryFifteenMinutes().WithoutOverlapping()
	s.Command("petabencana:sync").EveryFifteenMinutes().WithoutOverlapping()
	s.Command("predict:run").Hourly().WithoutOverlapping()
}
