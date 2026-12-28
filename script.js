/* ==================================================
   ALIZÉ FORT DE SALIMANI HAMBOU
   SCRIPT OFFICIEL — INTERACTIVITÉ & NAVIGATION
================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const burger = document.querySelector(".menu-burger");
    const nav = document.getElementById("nav-principale");
    const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];

    /* ========== MENU BURGER MOBILE ========== */
    if (burger && nav) {
        const fermerMenu = () => {
            nav.classList.remove("ouvert");
            burger.setAttribute("aria-expanded", "false");
        };

        burger.addEventListener("click", () => {
            const estOuvert = nav.classList.toggle("ouvert");
            burger.setAttribute("aria-expanded", String(estOuvert));
        });

        navLinks.forEach((link) => {
            link.addEventListener("click", fermerMenu);
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") fermerMenu();
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) fermerMenu();
        });
    }

    /* ========== LIEN ACTIF AU DÉFILEMENT ========== */
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    const mettreAJourLienActif = () => {
        const positionScroll = window.scrollY + 140;
        let sectionActiveId = sections[0]?.id || "";

        sections.forEach((sec) => {
            if (sec.offsetTop <= positionScroll) {
                sectionActiveId = sec.id;
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute("href");
            link.classList.toggle("active", href === `#${sectionActiveId}`);
        });
    };

    window.addEventListener("scroll", mettreAJourLienActif, { passive: true });
    mettreAJourLienActif();

    /* ========== BADGE PROCHAIN MATCH ========== */
    const prochainMatch = document.querySelector('[data-prochain-match="true"]');
    if (prochainMatch && !prochainMatch.querySelector(".badge-prochain-match")) {
        const badge = document.createElement("span");
        badge.className = "badge-prochain-match";
        badge.textContent = "Prochain match";
        prochainMatch.prepend(badge);
    }

    /* ========== LOGOS DANS LE CALENDRIER ========== */
    const logosClubs = {
        "alize fort": "LOGO/ALIZE FORT.png",
        "alizé fort": "LOGO/ALIZE FORT.png",
        "petit harlem": "LOGO/PETIT HARLEM.jpg",
        "ngaya club": "LOGO/NGAYA CLUB.jpg",
        "kaz club": "LOGO/KAZ CLUB.jpg",
        "dynamo club": "LOGO/DYNAMO CLUB CHAMLÉ.jpg",
        "fc mvoumbari": "LOGO/FC MVOUMBARI.jpg",
        "a.s.i.m": "LOGO/ASIM CLUB.jpg",
        "fc mdjoiezi": "LOGO/FC MDJOIEZI.jpg",
        "fc mtsamdou": "LOGO/FC MTSAMDOU.jpg",
        "twamaya club": "LOGO/TWAMAYA CLUB.jpg",
        "enfant des comores": "LOGO/ENFANTS DES COMORES.jpg",
        "ajsd club": "LOGO/AJSD CLUB.jpg",
        "avenir club": "LOGO/AVENIR CLUB.jpg",
        "us selea": "LOGO/US SELEA.jpg",
        "us mbeni": "LOGO/USM.jpg",
        "coin nord": "LOGO/COIN NORD.jpg",
        "jacm": "LOGO/JACM.jpg",
        "mlaouni club": "LOGO/FC MLAOUNI.jpg"
    };

    document.querySelectorAll(".carte-match .equipes").forEach((el) => {
        if (el.querySelector(".match-duel")) return;
        const texte = el.textContent.trim();
        const parties = texte.split(/\s+vs\s+/i);
        if (parties.length !== 2) return;

        const creerLigne = (nom) => {
            const cle = nom.trim().toLowerCase();
            const src = logosClubs[cle];
            const ligne = document.createElement("span");
            ligne.className = "match-equipe";

            if (src) {
                const img = document.createElement("img");
                img.src = src;
                img.alt = `Logo ${nom.trim()}`;
                img.className = "logo-match";
                img.width = 26;
                img.height = 26;
                img.loading = "lazy";
                img.onerror = () => { img.style.display = "none"; };
                ligne.appendChild(img);
            }

            const spanNom = document.createElement("span");
            spanNom.textContent = nom.trim();
            ligne.appendChild(spanNom);
            return ligne;
        };

        const duel = document.createElement("span");
        duel.className = "match-duel";

        const vs = document.createElement("span");
        vs.className = "match-vs";
        vs.textContent = "VS";

        duel.append(creerLigne(parties[0]), vs, creerLigne(parties[1]));
        el.textContent = "";
        el.appendChild(duel);
    });

    /* ========== FILTRES & RECHERCHE EFFECTIF ========== */
    const sectionEffectif = document.getElementById("effectif");
    if (sectionEffectif) {
        const categories = Array.from(sectionEffectif.querySelectorAll(".categorie-poste"));
        const cartesJoueurs = Array.from(sectionEffectif.querySelectorAll(".carte-joueur"));

        const outils = document.createElement("div");
        outils.className = "outils-effectif";

        const barreFiltres = document.createElement("div");
        barreFiltres.className = "filtres-bar";
        barreFiltres.setAttribute("role", "group");
        barreFiltres.setAttribute("aria-label", "Filtrer l'effectif par poste");

        const filtres = [
            { label: "Tous", valeur: "tous" },
            { label: "Gardiens", valeur: "gardien" },
            { label: "Défenseurs", valeur: "défenseur" },
            { label: "Milieux", valeur: "milieu" },
            { label: "Attaquants", valeur: "attaquant" }
        ];

        let filtreActif = "tous";
        let rechercheActive = "";

        const appliquerFiltres = () => {
            const terme = rechercheActive.trim().toLowerCase();

            cartesJoueurs.forEach((carte) => {
                const poste = (carte.querySelector(".poste-joueur")?.textContent || "").trim().toLowerCase();
                const nom = (carte.querySelector(".nom-joueur")?.textContent || "").trim().toLowerCase();

                const matchPoste = filtreActif === "tous" || poste.includes(filtreActif);
                const matchNom = !terme || nom.includes(terme);
                carte.style.display = matchPoste && matchNom ? "" : "none";
            });

            categories.forEach((cat) => {
                const aVisible = Array.from(cat.querySelectorAll(".carte-joueur")).some(
                    (c) => c.style.display !== "none"
                );
                cat.style.display = aVisible ? "" : "none";
            });
        };

        filtres.forEach((f, index) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `filtre-btn${index === 0 ? " actif" : ""}`;
            btn.textContent = f.label;
            btn.dataset.filtre = f.valeur;

            btn.addEventListener("click", () => {
                filtreActif = f.valeur;
                barreFiltres.querySelectorAll(".filtre-btn").forEach((b) => b.classList.remove("actif"));
                btn.classList.add("actif");
                appliquerFiltres();
            });

            barreFiltres.appendChild(btn);
        });

        const inputRecherche = document.createElement("input");
        inputRecherche.type = "search";
        inputRecherche.className = "recherche-joueur";
        inputRecherche.placeholder = "Rechercher un joueur (ex. Farahane, Roro, C7)...";
        inputRecherche.setAttribute("aria-label", "Rechercher un joueur dans l'effectif");

        inputRecherche.addEventListener("input", (e) => {
            rechercheActive = e.target.value;
            appliquerFiltres();
        });

        outils.append(barreFiltres, inputRecherche);
        const introEffectif = sectionEffectif.querySelector("p");
        if (introEffectif) {
            introEffectif.insertAdjacentElement("afterend", outils);
        }
    }

    /* ========== LIGHTBOX PHOTOS ACTUALITÉS ========== */
    const imagesActu = Array.from(document.querySelectorAll("#actualites .actu-img"));
    if (imagesActu.length > 0) {
        const overlay = document.createElement("div");
        overlay.className = "lightbox-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-label", "Aperçu photo actualité");

        const btnClose = document.createElement("button");
        btnClose.type = "button";
        btnClose.className = "lightbox-close";
        btnClose.setAttribute("aria-label", "Fermer l'aperçu");
        btnClose.innerHTML = "&times;";

        const imgLightbox = document.createElement("img");
        imgLightbox.className = "lightbox-img";
        imgLightbox.alt = "";

        const captionLightbox = document.createElement("p");
        captionLightbox.className = "lightbox-caption";

        overlay.append(btnClose, imgLightbox, captionLightbox);
        document.body.appendChild(overlay);

        const fermerLightbox = () => {
            overlay.classList.remove("ouverte");
            document.body.style.overflow = "";
        };

        imagesActu.forEach((img) => {
            img.style.cursor = "zoom-in";
            img.addEventListener("click", () => {
                imgLightbox.src = img.currentSrc || img.src;
                imgLightbox.alt = img.alt;
                captionLightbox.textContent = img.alt;
                overlay.classList.add("ouverte");
                document.body.style.overflow = "hidden";
            });
        });

        btnClose.addEventListener("click", fermerLightbox);
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) fermerLightbox();
        });
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && overlay.classList.contains("ouverte")) {
                fermerLightbox();
            }
        });
    }

    /* ========== BOUTON RETOUR EN HAUT ========== */
    const btnHaut = document.createElement("button");
    btnHaut.type = "button";
    btnHaut.className = "btn-haut-page";
    btnHaut.textContent = "↑ Haut";
    btnHaut.setAttribute("aria-label", "Retour en haut de la page");
    document.body.appendChild(btnHaut);

    const toggleBtnHaut = () => {
        btnHaut.style.display = window.scrollY > 450 ? "block" : "none";
    };

    btnHaut.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", toggleBtnHaut, { passive: true });
    toggleBtnHaut();
});