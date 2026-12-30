// Tema e animações do site (um arquivo para todas as páginas)
const raiz = document.documentElement;
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Aplica o tema salvo antes de a página aparecer
try { if (localStorage.getItem("tema") === "dark") raiz.classList.add("dark"); } catch (e) {}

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
            try { localStorage.setItem("tema", raiz.classList.contains("dark") ? "dark" : "light"); } catch (e) {}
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
        ".titulo h1, .titulo p, .t1, .tecnologias li, main h1, .descricao, main section p.p1, .futuro p, .atualmente p, .interesse, .card-projeto, .card-contato"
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
