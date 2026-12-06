
import { useEffect, useState } from "react";
import {
    Routes,
    Route,
    NavLink,
    Link,
    useParams
} from "react-router-dom";

import type { Match, Customer, TeamFilter } from "./types";

import { getMatches, getCustomer } from "./api";

import MatchList from "./MatchList";
import FilterBar from "./FilterBar";
import TrainingList from "./TrainingList";
import MatchDetails from "./MatchDetails";

import "./App.css";


// Restore saved team filter

function getSavedFilter(): TeamFilter {
    try {
        const saved = localStorage.getItem("selectedTeam");

        if (
            saved === "all" ||
            saved === "men" ||
            saved === "women" ||
            saved === "juniors"
        ) {
            return saved;
        }
    } catch {
        console.warn("LocalStorage is unavailable.");
    }

    return "all";
}


// Match team categories

function getTeamCategory(team: string): string {
    const name = (team || "").trim().toLowerCase();

    if (name === "men") {
        return "men";
    }

    if (name === "women") {
        return "women";
    }

    if (/boys|girls|junior|u\d+/i.test(name)) {
        return "juniors";
    }

    return "other";
}


// Match details route

interface DetailsRouteProps {
    matches: Match[];
}

function DetailsRoute({ matches }: DetailsRouteProps) {
    const { id } = useParams<{ id: string }>();

    const existingMatch = matches.find(match => match.id === id);

    const [foundMatch, setFoundMatch] = useState<Match | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        if (existingMatch) {
            return;
        }

        let active = true;

        async function findMatch() {
            setLoading(true);
            setError("");
            setFoundMatch(null);

            try {
                let cursor: string | undefined;
                const visited = new Set<string>();

                do {
                    const data = await getMatches(cursor);

                    if (!active) return;

                    if (!Array.isArray(data.items)) {
                        throw new Error("Invalid match data.");
                    }

                    const match = data.items.find(
                        item => item.id === id
                    );

                    if (match) {
                        setFoundMatch(match);
                        return;
                    }

                    cursor = data.next ?? undefined;

                    if (cursor) {
                        if (visited.has(cursor)) {
                            throw new Error("Invalid pagination.");
                        }

                        visited.add(cursor);
                    }

                } while (cursor);

            } catch {
                if (active) {
                    setError("Could not load match details.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void findMatch();

        return () => {
            active = false;
        };

    }, [id, existingMatch, retry]);

    if (existingMatch) {
        return <MatchDetails matches={[existingMatch]} />;
    }

    if (loading) {
        return <p role="status">Loading match details...</p>;
    }

    if (error) {
        return (
            <section>
                <p role="alert">{error}</p>

                <button
                    type="button"
                    onClick={() => setRetry(value => value + 1)}
                >
                    Try Again
                </button>

                <p>
                    <Link to="/">Back to Matches</Link>
                </p>
            </section>
        );
    }

    return (
        <MatchDetails
            matches={foundMatch ? [foundMatch] : []}
        />
    );
}


// Main React application

export default function App() {

    const [matches, setMatches] = useState<Match[]>([]);

    const [customer, setCustomer] =
        useState<Customer | null>(null);

    const [selectedTeam, setSelectedTeam] =
        useState<TeamFilter>(getSavedFilter);

    const [nextCursor, setNextCursor] =
        useState<string | null>(null);

    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [customerLoading, setCustomerLoading] =
        useState(true);

    const [customerError, setCustomerError] =
        useState("");

    const [reload, setReload] = useState(0);

    const [customerReload, setCustomerReload] =
        useState(0);


    // Load initial match data

    useEffect(() => {
        let active = true;

        getMatches()
            .then(data => {
                if (!active) return;

                if (!Array.isArray(data.items)) {
                    throw new Error("Invalid match data.");
                }

                setMatches(data.items);
                setNextCursor(data.next ?? null);
                setTotal(data.total ?? data.items.length);
            })
            .catch(() => {
                if (active) {
                    setError(
                        "Could not load matches. Please try again."
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };

    }, [reload]);


    // Load customer information

    useEffect(() => {
        let active = true;

        getCustomer()
            .then(data => {
                if (active) {
                    setCustomer(data);
                }
            })
            .catch(() => {
                if (active) {
                    setCustomerError(
                        "Could not load club information."
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setCustomerLoading(false);
                }
            });

        return () => {
            active = false;
        };

    }, [customerReload]);


    // Change and save team filter

    function changeFilter(team: TeamFilter) {
        setSelectedTeam(team);

        try {
            localStorage.setItem("selectedTeam", team);
        } catch {
            console.warn("Could not save filter.");
        }
    }


    // Filter loaded matches

    const filteredMatches = matches.filter(match =>
        selectedTeam === "all" ||
        getTeamCategory(match.team) === selectedTeam
    );


    // Load next page

    async function loadMore() {
        if (!nextCursor || loading) {
            return;
        }

        setLoading(true);
        setError("");

        try {
            const data = await getMatches(nextCursor);

            if (!Array.isArray(data.items)) {
                throw new Error("Invalid match data.");
            }

            setMatches(previous => {
                const existingIds = new Set(
                    previous.map(match => match.id)
                );

                return [
                    ...previous,
                    ...data.items.filter(
                        match => !existingIds.has(match.id)
                    )
                ];
            });

            setNextCursor(
                data.next === nextCursor
                    ? null
                    : data.next ?? null
            );

            setTotal(data.total ?? total);

        } catch {
            setError(
                "Could not load more matches. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }


    // Retry match request

    function retryMatches() {
        if (matches.length > 0 && nextCursor) {
            void loadMore();
            return;
        }

        setError("");
        setLoading(true);
        setReload(previous => previous + 1);
    }


    // Retry customer request

    function retryCustomer() {
        setCustomerError("");
        setCustomerLoading(true);
        setCustomerReload(previous => previous + 1);
    }


    // Matches page

    const matchesPage = (
        <>
            <section className="hero">
                <h1>Matches and Training Schedule</h1>

                <p>
                    Find upcoming matches, previous results
                    and weekly training schedules.
                </p>

                <p>React and TypeScript version</p>
            </section>

            <section id="matches">

                <h2>Matches and Results</h2>

                <FilterBar
                    selectedTeam={selectedTeam}
                    onFilterChange={changeFilter}
                />

                {loading && (
                    <p role="status">
                        Loading matches...
                    </p>
                )}

                {error && (
                    <div role="alert">
                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={retryMatches}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && matches.length === 0 && (
                    <p role="status">
                        No matches available.
                    </p>
                )}

                {matches.length > 0 && (
                    <>
                        <p role="status">
                            Showing {filteredMatches.length} of{" "}
                            {matches.length} loaded matches{" "}
                            ({total} total).
                        </p>

                        <div className="table-container">
                            <MatchList
                                matches={filteredMatches}
                            />
                        </div>
                    </>
                )}

                {nextCursor && !error && (
                    <button
                        type="button"
                        onClick={loadMore}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "Show More"}
                    </button>
                )}

            </section>
        </>
    );


    // Training page

    const trainingPage = (
        <>
            <section className="hero">
                <h1>Training Times</h1>

                <p>
                    Find weekly training schedules and
                    information about Lapuan Lepakot ry.
                </p>
            </section>

            {customerLoading && (
                <section>
                    <h2>Training Schedule</h2>

                    <p role="status">
                        Loading training schedules...
                    </p>
                </section>
            )}

            {customerError && (
                <section>
                    <h2>Training Schedule</h2>

                    <p role="alert">
                        {customerError}
                    </p>

                    <button
                        type="button"
                        onClick={retryCustomer}
                    >
                        Try Again
                    </button>
                </section>
            )}

            {!customerLoading && !customerError && customer && (
                <>
                    <TrainingList
                        training={customer.training ?? []}
                    />

                    <section>
                        <h2>Club Information</h2>

                        <p>
                            <strong>Club: </strong>
                            {customer.company || "Not available"}
                        </p>

                        <p>
                            <strong>Club Type: </strong>
                            {customer.type || "Not available"}
                        </p>

                        <p>
                            <strong>Location: </strong>
                            {customer.town || "Not available"}
                        </p>

                        <p>
                            <strong>Contact Person: </strong>
                            {customer.contact || "Not available"}
                        </p>
                    </section>
                </>
            )}

            {!customerLoading && !customerError && !customer && (
                <p>No club information available.</p>
            )}
        </>
    );


    // Application layout and routes

    return (
        <>
            <header>

                <div className="logo">
                    Lapuan Lepakot ry

                    <span>
                        Floorball Club · Lapua
                    </span>
                </div>

                <nav aria-label="Main navigation">
                    <ul>
                        <li>
                            <NavLink to="/" end>
                                Matches
                            </NavLink>
                        </li>

                        <li>
                            <NavLink to="/training">
                                Training Times
                            </NavLink>
                        </li>
                    </ul>
                </nav>

            </header>

            <main>

                <Routes>

                    <Route
                        path="/"
                        element={matchesPage}
                    />

                    <Route
                        path="/training"
                        element={trainingPage}
                    />

                    <Route
                        path="/match/:id"
                        element={
                            <DetailsRoute matches={matches} />
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <section>
                                <h1>Page Not Found</h1>

                                <p>
                                    The requested page does not exist.
                                </p>

                                <Link to="/">
                                    Back to Matches
                                </Link>
                            </section>
                        }
                    />

                </Routes>

            </main>

            <footer>
                <p>Lapuan Lepakot ry | Lapua, Finland</p>

                <p>© 2026 Lapuan Lepakot ry</p>
            </footer>
        </>
    );
}
