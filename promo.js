const promo = document.getElementById("promo");

const promoUrl =
    "https://vectorsigma.org/briefer/api/v1/promo?customer=2";

async function loadPromo() {
    if (!promo) return;

    try {
        const response = await fetch(promoUrl);

        if (!response.ok) {
            throw new Error("Campaign unavailable");
        }

        const campaign = await response.json();

        promo.replaceChildren();
        promo.dataset.id = campaign.id;
        promo.dataset.revealed = "false";

        // Display title if available
        if (campaign.title) {
            const heading = document.createElement("h2");
            heading.textContent = campaign.title;
            promo.appendChild(heading);
        }

        // Display campaign text
        const text = document.createElement("p");
        text.textContent = campaign.text;
        promo.appendChild(text);

        // Create reveal button
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Reveal Code";

        // Reveal campaign code
        function revealCode() {
            const code = document.createElement("p");
            code.textContent = campaign.code;

            promo.appendChild(code);
            promo.dataset.revealed = "true";

            button.remove();
        }

        // Check previously revealed campaign
        const savedId = localStorage.getItem("revealedPromo");

        if (savedId === campaign.id) {
            revealCode();
        } else {
            promo.appendChild(button);

            button.addEventListener("click", () => {
                revealCode();

                localStorage.setItem(
                    "revealedPromo",
                    campaign.id
                );
            });
        }

        promo.hidden = false;

    } catch (error) {
        promo.hidden = true;
        console.warn("Campaign could not be loaded", error);
    }
}

loadPromo();