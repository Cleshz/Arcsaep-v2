export const BATCH_OPTIONS = [
	'ALL',
	'2020 INT MCA',
	'2021 INT MCA',
	'2022 BCA DS',
	'2022 BCA',
	'2022 INT MCA',
	'2023 MCA',
	'2023 BCA DS',
	'2023 BCA',
	'2023 INT MCA',
	'2024 MCA',
	'2024 BCA'
] as const;

export type BatchFilter = (typeof BATCH_OPTIONS)[number];
