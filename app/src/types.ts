
 // TypeScript types for Lapuan Lepakot API

export interface Match {
    id: string;
    team: string;
    opponent: string;
    date: string;
    time: string;
    venue: string;
    home: boolean;
    result?: string | null;
    periods?: string[] | null;
}

export interface Training {
    team: string;
    day: string;
    time: string;
    place: string;
}

export interface Customer {
    company: string;
    type: string;
    town: string;
    contact: string;
    training: Training[];
}

export interface MatchResponse {
    kind: string;
    total: number;
    items: Match[];
    next?: string | null;
}

export type TeamFilter =
    | "all"
    | "men"
    | "women"
    | "juniors"
    | "boys u12"
    | "girls u12"
    | "boys u15";
