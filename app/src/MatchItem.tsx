
import { Link } from "react-router-dom";
import type { Match } from "./types";

interface MatchItemProps {
    match: Match;
}

export default function MatchItem({ match }: MatchItemProps) {

    return (
        <tr>

            <td>
                {match.date || "Not available"}
            </td>

            <td>
                {match.team || "Not available"}
            </td>

            <td>
                <Link to={`/match/${match.id}`}>
                    {match.opponent || "Not available"}
                </Link>
            </td>

            <td>
                {match.time || "Not available"}
            </td>

            <td>
                {match.venue || "Not available"}
            </td>

            <td>
                {match.result || "Not played"}
            </td>

        </tr>
    );
}
