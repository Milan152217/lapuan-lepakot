import type { TeamFilter } from "./types";

interface FilterBarProps {
    selectedTeam: TeamFilter;
    onFilterChange: (team: TeamFilter) => void;
}

export default function FilterBar({
    selectedTeam,
    onFilterChange
}: FilterBarProps) {

    return (
        <div
            className="filter-buttons"
            role="group"
            aria-label="Filter matches by team"
        >

            <button
                type="button"
                aria-pressed={selectedTeam === "all"}
                onClick={() => onFilterChange("all")}
            >
                All Teams
            </button>

            <button
                type="button"
                aria-pressed={selectedTeam === "men"}
                onClick={() => onFilterChange("men")}
            >
                Men
            </button>

            <button
                type="button"
                aria-pressed={selectedTeam === "women"}
                onClick={() => onFilterChange("women")}
            >
                Women
            </button>

            <button
                type="button"
                aria-pressed={selectedTeam === "juniors"}
                onClick={() => onFilterChange("juniors")}
            >
                Juniors
            </button>

        </div>
    );
}