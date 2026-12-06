import type { Training } from "./types";

interface TrainingListProps {
    training: Training[];
}

export default function TrainingList({
    training
}: TrainingListProps) {

    if (training.length === 0) {
        return <p>No training schedules available.</p>;
    }

    return (
        <section id="training-times">

            <h2>Training Times</h2>

            <p>
                Showing {training.length} training schedules.
            </p>

            <table>

                <caption>Weekly training schedule</caption>

                <thead>
                    <tr>
                        <th scope="col">Team</th>
                        <th scope="col">Day</th>
                        <th scope="col">Time</th>
                        <th scope="col">Location</th>
                    </tr>
                </thead>

                <tbody>
                    {training.map((item, index) => (
                        <tr key={index}>
                            <td>{item.team || "Not available"}</td>
                            <td>{item.day || "Not available"}</td>
                            <td>{item.time || "Not available"}</td>
                            <td>{item.place || "Not available"}</td>
                        </tr>
                    ))}
                </tbody>

            </table>

        </section>
    );
}