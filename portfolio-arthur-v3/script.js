// Tema e animações do site (um arquivo para todas as páginas)
const raiz = document.documentElement;
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Aplica o tema salvo antes de a página aparecer
try { if (localStorage.getItem("tema") !== "light") raiz.classList.add("dark"); } catch (e) { raiz.classList.add("dark"); }

document.addEventListener("DOMContentLoaded", () => {
    const botao = document.getElementById("tema");

    function atualizarIcone() {
        const escuro = raiz.classList.contains("dark");
        botao.textContent = escuro ? "☀️" : "🌙";
        botao.setAttribute("aria-label", escuro ? "Ativar tema claro" : "Ativar tema escuro");
    }
    atualizarIcone();

    botao.addEventListener("click", (evento) => {
        const trocar = () => {
            raiz.classList.toggle("dark");
            atualizarIcone();
            try { localStorage.setItem("tema", raiz.classList.contains("dark") ? "dark" : "light"); } catch (e) { raiz.classList.add("dark"); }
        };
        if (!document.startViewTransition || semMovimento) return trocar();

        // O novo tema se abre em círculo a partir do botão
        const r = botao.getBoundingClientRect();
        const x = evento.clientX || r.left + r.width / 2;
        const y = evento.clientY || r.top + r.height / 2;
        const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        raiz.classList.add("trocando-tema");
        const transicao = document.startViewTransition(trocar);
        transicao.ready.then(() => raiz.animate(
            { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
            { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
        ));
        transicao.finished.finally(() => raiz.classList.remove("trocando-tema"));
    });

    if (semMovimento || !("IntersectionObserver" in window)) return;

    // Elementos entram em sequência quando aparecem na tela
    const alvos = document.querySelectorAll(
        "h1, main h2, .intro, .descricao, .acoes, .tecnologias li, .texto p, .card"
    );
    const observador = new IntersectionObserver((entradas) => {
        entradas.filter(e => e.isIntersecting).forEach((entrada, i) => {
            const el = entrada.target;
            observador.unobserve(el);
            el.classList.remove("oculto");
            el.animate(
                [{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }],
                { duration: 700, delay: i * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
            );
        });
    }, { threshold: 0.1 });
    alvos.forEach(el => { el.classList.add("oculto"); observador.observe(el); });
});

// Navegação, voltar ao topo, efeitos do hero e dos cards
raiz.classList.add("js");
document.addEventListener("DOMContentLoaded", () => {
    const menu = document.querySelector(".menu");
    const lista = menu.querySelector("ul");
    const abrir = document.createElement("button");
    abrir.className = "hamburguer";
    abrir.textContent = "☰";
    abrir.setAttribute("aria-label", "Abrir menu");
    abrir.setAttribute("aria-expanded", "false");
    const alternar = (aberto) => {
        lista.classList.toggle("aberto", aberto);
        abrir.setAttribute("aria-expanded", aberto);
    };
    abrir.addEventListener("click", () => alternar(!lista.classList.contains("aberto")));
    document.addEventListener("keydown", e => e.key === "Escape" && alternar(false));
    menu.insertBefore(abrir, lista);

    const topo = document.createElement("button");
    topo.className = "topo";
    topo.textContent = "↑";
    topo.setAttribute("aria-label", "Voltar ao topo");
    topo.addEventListener("click", () => scrollTo({ top: 0, behavior: semMovimento ? "auto" : "smooth" }));
    document.body.append(topo);

    const aoRolar = () => {
        menu.classList.toggle("rolou", scrollY > 20);
        topo.classList.toggle("visivel", scrollY > 300);
    };
    addEventListener("scroll", aoRolar, { passive: true });
    aoRolar();

    const alvo = document.querySelector(".digitando");
    if (alvo && !semMovimento) {
        const frases = ["Desenvolvedor Front-end em formação", "Estudante de ADS", "HTML • CSS • JavaScript • Python"];
        let f = 0, n = 0, passo = 1;
        (function digitar() {
            n += passo;
            alvo.textContent = frases[f].slice(0, n);
            let espera = passo > 0 ? 60 : 30;
            if (n === frases[f].length) { passo = -1; espera = 1800; }
            else if (n === 0) { passo = 1; f = (f + 1) % frases.length; }
            setTimeout(digitar, espera);
        })();
    }

    if (semMovimento || !matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("pointermove", e => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            card.style.setProperty("--x", x + "px");
            card.style.setProperty("--y", y + "px");
            card.style.setProperty("--ry", (x / r.width - .5) * 6 + "deg");
            card.style.setProperty("--rx", (.5 - y / r.height) * 6 + "deg");
        });
        card.addEventListener("pointerleave", () => ["--rx", "--ry"].forEach(p => card.style.removeProperty(p)));
    });
});
