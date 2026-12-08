package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_08_000100_create_provinces_table", Run: createProvincesTable},
	{Name: "2026_12_08_000200_create_disaster_types_table", Run: createDisasterTypesTable},
	{Name: "2026_12_08_000300_create_volcanoes_table", Run: createVolcanoesTable},
	{Name: "2026_12_08_000400_create_shelters_table", Run: createSheltersTable},
	{Name: "2026_12_08_000500_create_evacuation_routes_table", Run: createEvacuationRoutesTable},
	{Name: "2026_12_08_000600_create_disasters_table", Run: createDisastersTable},
	{Name: "2026_12_08_000700_create_predictions_table", Run: createPredictionsTable},
	{Name: "2026_12_08_000800_create_solutions_table", Run: createSolutionsTable},
	{Name: "2026_12_08_000900_create_mitigations_table", Run: createMitigationsTable},
	{Name: "2026_12_08_001000_create_readiness_items_table", Run: createReadinessItemsTable},
	{Name: "2026_12_08_001100_create_bmkg_events_table", Run: createBmkgEventsTable},
	{Name: "2026_12_08_001200_create_citizen_reports_table", Run: createCitizenReportsTable},
	{Name: "2026_12_08_001300_add_role_to_users_table", Run: addRoleToUsersTable},
}
