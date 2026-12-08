document.addEventListener("DOMContentLoaded", () => {
    // 1. Défilement fluide sur les ancres (#...)
    document.querySelectorAll('a[href^="#"]').forEach((lien) => {
        lien.addEventListener("click", (e) => {
            const idCible = lien.getAttribute("href");
            if (!idCible || idCible === "#") return;

            const cible = document.querySelector(idCible);
            if (cible) {
                e.preventDefault();
                cible.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Helper pour créer une barre de boutons avec état actif
    function creerBarreFiltres(options, onSelect) {
        const barre = document.createElement("div");
        barre.className = "filtres-bar";
        barre.setAttribute("role", "group");

        const boutons = options.map((opt, index) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "filtre-btn" + (index === 0 ? " actif" : "");
            btn.textContent = opt.label;
            btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");

            btn.addEventListener("click", () => {
                boutons.forEach((b) => {
                    b.classList.remove("actif");
                    b.setAttribute("aria-pressed", "false");
                });
                btn.classList.add("actif");
                btn.setAttribute("aria-pressed", "true");
                onSelect(opt);
            });

            barre.appendChild(btn);
            return btn;
        });

        return barre;
    }

    // 2. Filtre de l'effectif par poste
    const sectionEffectif = document.querySelector("#effectif");
    const blocsPostes = sectionEffectif
        ? Array.from(sectionEffectif.querySelectorAll(".categorie-poste"))
        : [];

    if (sectionEffectif && blocsPostes.length > 0) {
        const filtresPoste = [
            { label: "Tous", motCle: "" },
            { label: "Gardiens", motCle: "Gardien" },
            { label: "Défenseurs", motCle: "Défenseur" },
            { label: "Milieux", motCle: "Milieu" },
            { label: "Attaquants", motCle: "Attaquant" }
        ];

        const barrePostes = creerBarreFiltres(filtresPoste, (opt) => {
            blocsPostes.forEach((bloc) => {
                const correspond = !opt.motCle || bloc.textContent.includes(opt.motCle);
                bloc.style.display = correspond ? "" : "none";
            });
        });

        const introEffectif = sectionEffectif.querySelector("p");
        if (introEffectif) {
            introEffectif.insertAdjacentElement("afterend", barrePostes);
        }
    }

    // 3. Filtre des actualités
    const sectionActus = document.querySelector("#actualites");
    const grilleActus = sectionActus
        ? sectionActus.querySelector(".actualites-grid")
        : null;
    const cartesActus = grilleActus
        ? Array.from(grilleActus.querySelectorAll(".actu-card"))
        : [];

    if (sectionActus && grilleActus && cartesActus.length > 0) {
        const filtresActus = [
            { label: "Toutes", type: "all" },
            { label: "Victoires", type: "victoire" },
            { label: "Matchs nuls", type: "nul" },
            { label: "Coupe", type: "coupe" }
        ];

        const barreActus = creerBarreFiltres(filtresActus, (opt) => {
            cartesActus.forEach((carte) => {
                const texte = carte.textContent.toUpperCase();
                let visible = true;

                if (opt.type === "victoire") {
                    visible = texte.includes("VICTOIRE");
                } else if (opt.type === "nul") {
                    visible = texte.includes("MATCH NUL");
                } else if (opt.type === "coupe") {
                    visible = carte.classList.contains("actu-coupe") || texte.includes("COUPE");
                }

                carte.style.display = visible ? "" : "none";
            });
        });

        grilleActus.parentNode.insertBefore(barreActus, grilleActus);
    }

    // 4. Bouton discret "↑ Haut"
    const btnHaut = document.createElement("button");
    btnHaut.type = "button";
    btnHaut.className = "btn-haut-page";
    btnHaut.textContent = "↑ Haut";
    btnHaut.setAttribute("aria-label", "Retour en haut de la page");

    btnHaut.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", () => {
        btnHaut.style.display = window.scrollY > 400 ? "block" : "none";
    }, { passive: true });

    document.body.appendChild(btnHaut);
});