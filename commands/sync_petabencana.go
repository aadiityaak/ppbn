package commands

import (
	"context"
	"flag"

	"go.laravel.com/console"

	"app/services"
)

type SyncPetabencana struct {
	TimePeriod int
	Disaster   string
}

func (*SyncPetabencana) Name() string { return "petabencana:sync" }

func (*SyncPetabencana) Description() string {
	return "Tarik laporan urun daya dari API PetaBencana.id"
}

func (c *SyncPetabencana) Flags(flags *flag.FlagSet) {
	flags.IntVar(&c.TimePeriod, "timeperiod", 86400, "Jendela laporan dalam detik (1-604800)")
	flags.StringVar(&c.Disaster, "disaster", "", "Filter jenis bencana: flood, earthquake, fire, haze, wind, volcano")
}

func (c *SyncPetabencana) Run(ctx context.Context, out *console.Console) error {
	count, err := services.From(ctx).Petabencana.Sync(ctx, c.TimePeriod, c.Disaster)
	if err != nil {
		return err
	}
	out.Successf("%d laporan PetaBencana disinkronkan.", count)

	return nil
}
