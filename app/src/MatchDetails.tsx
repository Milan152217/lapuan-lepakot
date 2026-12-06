
import { Link, useParams } from "react-router-dom";
import type { Match } from "./types";

interface MatchDetailsProps {
    matches: Match[];
}

export default function MatchDetails({
    matches
}: MatchDetailsProps) {

    const { id } = useParams<{ id: string }>();

    const match = matches.find(item => item.id === id);

    if (!match) {
        return (
            <section>
                <h1>Match Not Found</h1>

                <p>
                    This match is not available in the loaded data.
                </p>

                <Link to="/">Back to Matches</Link>
            </section>
        );
    }

    return (
        <section className="match-details">

            <h1>
                {match.team} vs {match.opponent}
            </h1>

            <p>
                <strong>Date: </strong>
                {match.date}
            </p>

            <p>
                <strong>Time: </strong>
                {match.time}
            </p>

            <p>
                <strong>Venue: </strong>
                {match.venue}
            </p>

            <p>
                <strong>Match Type: </strong>
                {match.home ? "Home Match" : "Away Match"}
            </p>

            <p>
                <strong>Result: </strong>
                {match.result || "Not played"}
            </p>

            {match.periods && match.periods.length > 0 && (
                <div>
                    <h2>Period Results</h2>

                    <ul>
                        {match.periods.map((period, index) => (
                            <li key={index}>
                                Period {index + 1}: {period}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <Link to="/">Back to Matches</Link>

        </section>
    );
}
