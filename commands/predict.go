package commands

import (
	"context"

	"go.laravel.com/console"

	"app/services"
)

type Predict struct{}

func (*Predict) Name() string { return "predict:run" }

func (*Predict) Description() string {
	return "Hitung ulang prediksi risiko dan solusi penanggulangan"
}

func (*Predict) Run(ctx context.Context, out *console.Console) error {
	result, err := services.From(ctx).Risk.Refresh(ctx)
	if err != nil {
		return err
	}

	out.Successf("%d prediksi dan %d solusi dihasilkan. Skor tertinggi: %d/100.", result.Predictions, result.Solutions, result.TopScore)

	return nil
}
