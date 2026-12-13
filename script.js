document.addEventListener("DOMContentLoaded", () => {
    const burgerBtn = document.querySelector(".menu-burger");
    const navMenu = document.querySelector("#nav-principale");
    const liensNav = navMenu ? Array.from(navMenu.querySelectorAll('a[href^="#"]')) : [];

    function fermerMenuMobile() {
        if (!burgerBtn || !navMenu) return;
        navMenu.classList.remove("ouvert");
        burgerBtn.setAttribute("aria-expanded", "false");
    }

    if (burgerBtn && navMenu) {
        burgerBtn.addEventListener("click", () => {
            const estOuvert = navMenu.classList.toggle("ouvert");
            burgerBtn.setAttribute("aria-expanded", estOuvert ? "true" : "false");
        });
    }

    // 1. Défilement fluide sur les ancres (#...) + fermeture du menu mobile
    document.querySelectorAll('a[href^="#"]').forEach((lien) => {
        lien.addEventListener("click", (e) => {
            const idCible = lien.getAttribute("href");
            if (!idCible || idCible === "#") return;

            const cible = document.querySelector(idCible);
            if (cible) {
                e.preventDefault();
                fermerMenuMobile();
                cible.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // Mise en surbrillance automatique du lien actif selon la section visible
    const sectionsObservees = liensNav
        .map((lien) => {
            const id = lien.getAttribute("href");
            const section = id ? document.querySelector(id) : null;
            return section ? { lien, section } : null;
        })
        .filter(Boolean);

    function mettreAJourLienActif() {
        if (sectionsObservees.length === 0) return;
        const positionScroll = window.scrollY + 130;
        let sectionCourante = sectionsObservees[0];

        sectionsObservees.forEach((item) => {
            if (item.section.offsetTop <= positionScroll) {
                sectionCourante = item;
            }
        });

        liensNav.forEach((l) => l.classList.remove("active"));
        sectionCourante.lien.classList.add("active");
    }

    window.addEventListener("scroll", mettreAJourLienActif, { passive: true });
    mettreAJourLienActif();

    // Helper : barre de filtres avec état actif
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

    // 2. Calendrier : filtres Domicile / Extérieur, logos & prochain match
    const sectionCalendrier = document.querySelector("#calendrier");
    const grilleMatchs = sectionCalendrier
        ? sectionCalendrier.querySelector(".matchs-grid")
        : null;
    const cartesMatchs = grilleMatchs
        ? Array.from(grilleMatchs.querySelectorAll(".carte-match"))
        : [];

    if (sectionCalendrier && grilleMatchs && cartesMatchs.length > 0) {
        const barreCalendrier = creerBarreFiltres(
            [
                { label: "Tous les matchs", type: "all" },
                { label: "Domicile (Salimani)", type: "domicile" },
                { label: "Extérieur", type: "exterieur" }
            ],
            (opt) => {
                cartesMatchs.forEach((carte) => {
                    if (opt.type === "all") {
                        carte.style.display = "";
                    } else {
                        carte.style.display = carte.classList.contains(opt.type) ? "" : "none";
                    }
                });
            }
        );
        grilleMatchs.parentNode.insertBefore(barreCalendrier, grilleMatchs);

        const logosClubs = {
            "alize fort": "LOGO/ALIZE FORT.png",
            "petit harlem": "LOGO/PETIT HARLEM.jpg",
            "ngaya club": "LOGO/NGAYA CLUB.jpg",
            "kaz club": "LOGO/KAZ CLUB.jpg",
            "dynamo club": "LOGO/DYNAMO CLUB CHAMLÉ.jpg",
            "fc mvoumbari": "LOGO/FC MVOUMBARI.jpg",
            "a.s.i.m": "LOGO/ASIM CLUB.jpg",
            "fc mdjoiezi": "LOGO/FC MDJOIEZI.jpg",
            "fc mtsamdou": "LOGO/FC MTSAMDOU.jpg",
            "twamaya club": "LOGO/TWAMAYA CLUB.jpg",
            "twamaya fc": "LOGO/TWAMAYA CLUB.jpg",
            "enfant des comores": "LOGO/ENFANTS DES COMORES.jpg",
            "ajsd club": "LOGO/AJSD CLUB.jpg",
            "avenir club": "LOGO/AVENIR CLUB.jpg",
            "us selea": "LOGO/US SELEA.jpg",
            "us mbeni": "LOGO/USM.jpg",
            "jacm": "LOGO/JACM.jpg",
            "mlaouni club": "LOGO/FC MLAOUNI.jpg"
        };

        const normaliser = (txt) =>
            txt
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .trim();

        const moisFr = {
            janvier: 0,
            fevrier: 1,
            mars: 2,
            avril: 3,
            mai: 4,
            juin: 5,
            juillet: 6,
            aout: 7,
            septembre: 8,
            octobre: 9,
            novembre: 10,
            decembre: 11
        };

        const aujourdhui = new Date();
        aujourdhui.setHours(0, 0, 0, 0);
        let prochainMatchTrouve = false;

        cartesMatchs.forEach((carte) => {
            const elEquipes = carte.querySelector(".equipes");
            if (elEquipes && elEquipes.textContent.includes(" vs ")) {
                const [nomDom, nomExt] = elEquipes.textContent.split(" vs ");
                const srcDom = logosClubs[normaliser(nomDom)];
                const srcExt = logosClubs[normaliser(nomExt)];

                elEquipes.innerHTML = `
                    <span class="match-duel">
                        <span class="match-equipe">
                            ${srcDom ? `<img src="${srcDom}" alt="" class="logo-match" loading="lazy" onerror="this.style.display='none';">` : ""}
                            <span>${nomDom.trim()}</span>
                        </span>
                        <span class="match-vs">VS</span>
                        <span class="match-equipe">
                            ${srcExt ? `<img src="${srcExt}" alt="" class="logo-match" loading="lazy" onerror="this.style.display='none';">` : ""}
                            <span>${nomExt.trim()}</span>
                        </span>
                    </span>
                `;
            }

            if (!prochainMatchTrouve) {
                const texteJournee = normaliser(carte.querySelector(".journee")?.textContent || "");
                const matchDate = texteJournee.match(/(\d{1,2})(?:er)?\s+([a-z]+)\s+(\d{4})/);
                if (matchDate) {
                    const jour = parseInt(matchDate[1], 10);
                    const mois = moisFr[matchDate[2]];
                    const annee = parseInt(matchDate[3], 10);
                    if (mois !== undefined) {
                        const dateMatch = new Date(annee, mois, jour);
                        if (dateMatch >= aujourdhui) {
                            prochainMatchTrouve = true;
                            carte.classList.add("prochain-match");
                            const badge = document.createElement("span");
                            badge.className = "badge-prochain-match";
                            badge.textContent = "🔥 Prochain match";
                            carte.insertBefore(badge, carte.firstChild);
                        }
                    }
                }
            }
        });
    }

    // 3. Effectif : compteur dynamique par poste + filtre + recherche par nom
    const sectionEffectif = document.querySelector("#effectif");
    const blocsPostes = sectionEffectif
        ? Array.from(sectionEffectif.querySelectorAll(".categorie-poste"))
        : [];

    if (sectionEffectif && blocsPostes.length > 0) {
        let posteActif = "";
        let rechercheActive = "";

        const compterJoueurs = (motCle) => {
            if (!motCle) {
                return sectionEffectif.querySelectorAll(".carte-joueur").length;
            }
            return blocsPostes
                .filter((bloc) => bloc.textContent.includes(motCle))
                .reduce((total, bloc) => total + bloc.querySelectorAll(".carte-joueur").length, 0);
        };

        const outilsEffectif = document.createElement("div");
        outilsEffectif.className = "outils-effectif";

        const barrePostes = creerBarreFiltres(
            [
                { label: `Tous (${compterJoueurs("")})`, motCle: "" },
                { label: `Gardiens (${compterJoueurs("Gardien")})`, motCle: "Gardien" },
                { label: `Défenseurs (${compterJoueurs("Défenseur")})`, motCle: "Défenseur" },
                { label: `Milieux (${compterJoueurs("Milieu")})`, motCle: "Milieu" },
                { label: `Attaquants (${compterJoueurs("Attaquant")})`, motCle: "Attaquant" }
            ],
            (opt) => {
                posteActif = opt.motCle;
                filtrerEffectif();
            }
        );

        const inputRecherche = document.createElement("input");
        inputRecherche.type = "search";
        inputRecherche.className = "recherche-joueur";
        inputRecherche.placeholder = "🔍 Rechercher un joueur (ex: C7, Djabir, Badrani...)";
        inputRecherche.setAttribute("aria-label", "Rechercher un joueur dans l'effectif");

        inputRecherche.addEventListener("input", () => {
            rechercheActive = inputRecherche.value.trim().toLowerCase();
            filtrerEffectif();
        });

        function filtrerEffectif() {
            blocsPostes.forEach((bloc) => {
                const correspondPoste = !posteActif || bloc.textContent.includes(posteActif);
                if (!correspondPoste) {
                    bloc.style.display = "none";
                    return;
                }

                const cartesJoueurs = Array.from(bloc.querySelectorAll(".carte-joueur"));
                let visibles = 0;

                cartesJoueurs.forEach((carte) => {
                    const nom = (carte.querySelector(".nom-joueur")?.textContent || "").toLowerCase();
                    const matchNom = !rechercheActive || nom.includes(rechercheActive);
                    carte.style.display = matchNom ? "" : "none";
                    if (matchNom) visibles++;
                });

                bloc.style.display = visibles > 0 ? "" : "none";
            });
        }

        outilsEffectif.appendChild(barrePostes);
        outilsEffectif.appendChild(inputRecherche);

        const introEffectif = sectionEffectif.querySelector("p");
        if (introEffectif) {
            introEffectif.insertAdjacentElement("afterend", outilsEffectif);
        }
    }

    // 4. Actualités : filtres + Lightbox pour agrandir les photos
    const sectionActus = document.querySelector("#actualites");
    const grilleActus = sectionActus
        ? sectionActus.querySelector(".actualites-grid")
        : null;
    const cartesActus = grilleActus
        ? Array.from(grilleActus.querySelectorAll(".actu-card"))
        : [];

    if (sectionActus && grilleActus && cartesActus.length > 0) {
        const barreActus = creerBarreFiltres(
            [
                { label: "Toutes", type: "all" },
                { label: "Victoires", type: "victoire" },
                { label: "Matchs nuls", type: "nul" },
                { label: "Défaites", type: "defaite" },
                { label: "Coupe", type: "coupe" }
            ],
            (opt) => {
                cartesActus.forEach((carte) => {
                    const texte = carte.textContent.toUpperCase();
                    let visible = true;

                    if (opt.type === "victoire") {
                        visible = texte.includes("VICTOIRE");
                    } else if (opt.type === "nul") {
                        visible = texte.includes("MATCH NUL");
                    } else if (opt.type === "defaite") {
                        visible = carte.classList.contains("actu-defaite") || texte.includes("DÉFAITE") || texte.includes("FIN DE SÉRIE");
                    } else if (opt.type === "coupe") {
                        visible = carte.classList.contains("actu-coupe") || texte.includes("COUPE");
                    }

                    carte.style.display = visible ? "" : "none";
                });
            }
        );

        grilleActus.parentNode.insertBefore(barreActus, grilleActus);

        const imagesActus = grilleActus.querySelectorAll(".actu-img");
        if (imagesActus.length > 0) {
            const lightbox = document.createElement("div");
            lightbox.className = "lightbox-overlay";
            lightbox.innerHTML = `
                <button type="button" class="lightbox-close" aria-label="Fermer l'image">&times;</button>
                <img src="" alt="" class="lightbox-img">
                <p class="lightbox-caption"></p>
            `;
            document.body.appendChild(lightbox);

            const lbImg = lightbox.querySelector(".lightbox-img");
            const lbCaption = lightbox.querySelector(".lightbox-caption");
            const lbClose = lightbox.querySelector(".lightbox-close");

            const fermerLightbox = () => {
                lightbox.classList.remove("ouverte");
            };

            imagesActus.forEach((img) => {
                img.style.cursor = "zoom-in";
                img.addEventListener("click", () => {
                    lbImg.src = img.src;
                    lbImg.alt = img.alt;
                    lbCaption.textContent = img.alt;
                    lightbox.classList.add("ouverte");
                });
            });

            lbClose.addEventListener("click", fermerLightbox);
            lightbox.addEventListener("click", (e) => {
                if (e.target === lightbox) fermerLightbox();
            });
            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape") {
                    fermerLightbox();
                    fermerMenuMobile();
                }
            });
        }
    }

    // 5. Bouton discret "↑ Haut"
    const btnHaut = document.createElement("button");
    btnHaut.type = "button";
    btnHaut.className = "btn-haut-page";
    btnHaut.textContent = "↑ Haut";
    btnHaut.setAttribute("aria-label", "Retour en haut de la page");

    btnHaut.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener(
        "scroll",
        () => {
            btnHaut.style.display = window.scrollY > 400 ? "block" : "none";
        },
        { passive: true }
    );

    document.body.appendChild(btnHaut);
});