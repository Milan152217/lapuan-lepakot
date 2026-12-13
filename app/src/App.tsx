
import { useState } from "react";
import {
    Routes,
    Route,
    NavLink,
    Link,
    useParams
} from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import type { Match, TeamFilter } from "./types";

import { getMatches } from "./api";
import { useMatches } from "./useMatches";
import { useCustomer } from "./useCustomer";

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
            saved === "juniors" ||
            saved === "boys u12" ||
            saved === "girls u12" ||
            saved === "boys u15"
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
function DetailsRoute() {
    const { id } = useParams<{ id: string }>();

    const matchesQuery = useMatches();

    const matches =
        matchesQuery.data?.pages.flatMap(page => page.items) ?? [];

    const existingMatch = matches.find(match => match.id === id);

    const nextCursor =
        matchesQuery.data?.pages.at(-1)?.next ?? undefined;

    // Search remaining pages only when necessary
    const detailsQuery = useQuery({
        queryKey: ["match", 2, id, nextCursor],

        enabled:
            Boolean(id) &&
            matchesQuery.isSuccess &&
            !existingMatch &&
            Boolean(nextCursor),

        queryFn: async ({ signal }): Promise<Match | null> => {
            let cursor = nextCursor;
            const visited = new Set<string>();

            while (cursor) {
                if (visited.has(cursor)) {
                    throw new Error("Invalid pagination.");
                }

                visited.add(cursor);

                const data = await getMatches(cursor, signal);

                const match = data.items.find(
                    item => item.id === id
                );

                if (match) {
                    return match;
                }

                cursor = data.next ?? undefined;
            }

            return null;
        }
    });

    if (existingMatch) {
        return <MatchDetails matches={[existingMatch]} />;
    }

    if (
        matchesQuery.isPending ||
        (nextCursor && detailsQuery.isPending &&
            !matchesQuery.isError)
    ) {
        return <p role="status">Loading match details...</p>;
    }

    if (matchesQuery.isError || detailsQuery.isError) {
        return (
            <section>
                <p role="alert">
                    Could not load match details.
                </p>

                <button
                    type="button"
                    onClick={() => {
                        if (matchesQuery.isError) {
                            void matchesQuery.refetch();
                        } else {
                            void detailsQuery.refetch();
                        }
                    }}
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
            matches={
                detailsQuery.data ? [detailsQuery.data] : []
            }
        />
    );
}

// Main React application
export default function App() {

    const matchesQuery = useMatches();
    const customerQuery = useCustomer();

    const [selectedTeam, setSelectedTeam] =
        useState<TeamFilter>(getSavedFilter);

    // Read matches from TanStack Query cache
    const allMatches =
        matchesQuery.data?.pages.flatMap(page => page.items) ?? [];

    const matches = Array.from(
        new Map(
            allMatches.map(match => [match.id, match])
        ).values()
    );

    const total =
        matchesQuery.data?.pages[0]?.total ?? matches.length;

    const customer = customerQuery.data;

    // Change and save team filter
    function changeFilter(team: TeamFilter) {
        setSelectedTeam(team);

        try {
            localStorage.setItem("selectedTeam", team);
        } catch {
            console.warn("Could not save filter.");
        }
    }

    // Filter loaded matches by category or individual team
    const filteredMatches = matches.filter(match =>
        selectedTeam === "all" ||
        getTeamCategory(match.team) === selectedTeam ||
        (match.team || "").trim().toLowerCase() === selectedTeam
    );

    // Retry failed match request
    function retryMatches() {
        if (matchesQuery.isFetchNextPageError) {
            void matchesQuery.fetchNextPage();
        } else {
            void matchesQuery.refetch();
        }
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

                {matchesQuery.isFetching &&
                    matchesQuery.failureCount > 0 && (
                    <p role="status">
                        Server busy. Trying again
                        ({matchesQuery.failureCount}/3)...
                    </p>
                )}

                {matchesQuery.isPending &&
                    matchesQuery.failureCount === 0 && (
                    <p role="status">
                        Loading matches...
                    </p>
                )}

                {matchesQuery.isError && (
                    <div role="alert">
                        <p>
                            Could not load matches.
                            Please try again.
                        </p>

                        <button
                            type="button"
                            onClick={retryMatches}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {matchesQuery.isSuccess &&
                    matches.length === 0 && (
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

                        {filteredMatches.length === 0 ? (
                            <p>
                                No matches for the selected team
                                in the loaded results.
                            </p>
                        ) : (
                            <div className="table-container">
                                <MatchList
                                    matches={filteredMatches}
                                />
                            </div>
                        )}
                    </>
                )}

                {matchesQuery.hasNextPage &&
                    !matchesQuery.isError && (
                    <button
                        type="button"
                        onClick={() =>
                            void matchesQuery.fetchNextPage()
                        }
                        disabled={matchesQuery.isFetching}
                    >
                        {matchesQuery.isFetchingNextPage
                            ? "Loading..."
                            : "Show More"}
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

            {customerQuery.isPending && (
                <section>
                    <h2>Training Schedule</h2>

                    <p role="status">
                        {customerQuery.failureCount > 0
                            ? `Server busy. Trying again (${customerQuery.failureCount}/3)...`
                            : "Loading training schedules..."}
                    </p>
                </section>
            )}

            {customerQuery.isError && (
                <section>
                    <h2>Training Schedule</h2>

                    <p role="alert">
                        Could not load club information.
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            void customerQuery.refetch()
                        }
                    >
                        Try Again
                    </button>
                </section>
            )}

            {customer && (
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

            {customerQuery.isSuccess && !customer && (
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
                        element={<DetailsRoute />}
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
