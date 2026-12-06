import type { Match } from "./types";
import MatchItem from "./MatchItem";

interface MatchListProps {
    matches: Match[];
}

export default function MatchList({ matches }: MatchListProps) {

    if (matches.length === 0) {
        return <p>No matches found.</p>;
    }

    return (
        <table id="match-table">

            <caption>Club match schedule and results</caption>

            <thead>
                <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Team</th>
                    <th scope="col">Opponent</th>
                    <th scope="col">Time</th>
                    <th scope="col">Venue</th>
                    <th scope="col">Result</th>
                </tr>
            </thead>

            <tbody>
                {matches.map(match => (
                    <MatchItem
                        key={match.id}
                        match={match}
                    />
                ))}
            </tbody>

        </table>
    );
}