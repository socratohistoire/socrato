// Les références sont des pistes de lecture, jamais des documents supplémentaires exigés.
export type GuidePart = readonly [criterion: string, documents: readonly string[], first: string, second: string];
export type GuideBank = Readonly<Record<string, readonly GuidePart[]>>;
