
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
        <div className="team-filters">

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

            <div className="specific-team-filter">
                <label htmlFor="specific-team">
                    Select your team:
                </label>

                <select
                    id="specific-team"
                    value={selectedTeam}
                    onChange={event =>
                        onFilterChange(
                            event.target.value as TeamFilter
                        )
                    }
                >
                    <option value="all">All Teams</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="juniors">All Juniors</option>
                    <option value="boys u12">Boys U12</option>
                    <option value="girls u12">Girls U12</option>
                    <option value="boys u15">Boys U15</option>
                </select>

                <p className="filter-help">
                    Your team selection is saved for your next visit
                    when browser storage is available.
                </p>
            </div>

        </div>
    );
}
