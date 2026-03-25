const moviesList = document.getElementById("movies-list");
const movieForm = document.getElementById("movie-form");
const statusRegion = document.getElementById("movies-status");

function announce(message) {
    statusRegion.textContent = message;
}

function setRating(movieItem, value) {
    const ratingButtons = movieItem.querySelectorAll(".star-button");
    const ratingText = movieItem.querySelector(".rating-text");
    const movieTitle = movieItem.querySelector("h3")?.textContent || "Filme";

    ratingButtons.forEach((button) => {
        const buttonValue = Number(button.dataset.rating);
        const isActive = buttonValue <= value;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    ratingText.textContent = value > 0 ? `${value} de 5 estrelas` : "Sem avaliacao";
    announce(`${movieTitle} recebeu ${value} de 5 estrelas.`);
}

function getMovieTemplate(title, description) {
    return `
        <li class="movie-item">
            <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 420'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%25' stop-color='%231f2937'/><stop offset='100%25' stop-color='%23b20710'/></linearGradient></defs><rect width='300' height='420' fill='url(%23g)'/><rect x='18' y='18' width='264' height='384' rx='18' fill='rgba(0,0,0,0.28)'/><text x='50%25' y='50%25' text-anchor='middle' fill='white' font-size='28' font-family='Arial'>Novo Filme</text></svg>" alt="Poster ilustrado do filme ${title}.">
            <h3>${title}</h3>
            <p>${description}</p>
            <div class="rating" role="group" aria-label="Classificar filme ${title}">
                <button type="button" class="star-button" data-rating="1" aria-label="Dar 1 estrela">☆</button>
                <button type="button" class="star-button" data-rating="2" aria-label="Dar 2 estrelas">☆</button>
                <button type="button" class="star-button" data-rating="3" aria-label="Dar 3 estrelas">☆</button>
                <button type="button" class="star-button" data-rating="4" aria-label="Dar 4 estrelas">☆</button>
                <button type="button" class="star-button" data-rating="5" aria-label="Dar 5 estrelas">☆</button>
            </div>
            <p class="rating-text" aria-live="polite">Sem avaliacao</p>
            <button class="remove-button" type="button">Remover filme</button>
        </li>
    `;
}

function sanitizeText(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .trim();
}

moviesList.addEventListener("click", (event) => {
    const starButton = event.target.closest(".star-button");
    if (starButton) {
        const movieItem = starButton.closest(".movie-item");
        const ratingValue = Number(starButton.dataset.rating);
        setRating(movieItem, ratingValue);
        return;
    }

    const removeButton = event.target.closest(".remove-button");
    if (removeButton) {
        const movieItem = removeButton.closest(".movie-item");
        const movieTitle = movieItem.querySelector("h3")?.textContent || "Filme";
        movieItem.remove();
        announce(`${movieTitle} foi removido da lista.`);
    }
});

moviesList.addEventListener("keydown", (event) => {
    const currentStar = event.target.closest(".star-button");
    if (!currentStar) {
        return;
    }

    const ratingGroup = currentStar.closest(".rating");
    const starButtons = [...ratingGroup.querySelectorAll(".star-button")];
    const currentIndex = starButtons.indexOf(currentStar);
    const movieItem = currentStar.closest(".movie-item");

    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        const nextIndex = (currentIndex + 1) % starButtons.length;
        starButtons[nextIndex].focus();
        setRating(movieItem, Number(starButtons[nextIndex].dataset.rating));
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        const previousIndex = (currentIndex - 1 + starButtons.length) % starButtons.length;
        starButtons[previousIndex].focus();
        setRating(movieItem, Number(starButtons[previousIndex].dataset.rating));
    } else if (event.key >= "1" && event.key <= "5") {
        event.preventDefault();
        const value = Number(event.key);
        starButtons[value - 1].focus();
        setRating(movieItem, value);
    } else if (event.key === "Home") {
        event.preventDefault();
        starButtons[0].focus();
        setRating(movieItem, 1);
    } else if (event.key === "End") {
        event.preventDefault();
        const maxIndex = starButtons.length - 1;
        starButtons[maxIndex].focus();
        setRating(movieItem, 5);
    }
});

movieForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(movieForm);
    const rawTitle = String(formData.get("title") || "");
    const rawDescription = String(formData.get("description") || "");
    const title = sanitizeText(rawTitle);
    const description = sanitizeText(rawDescription);

    if (!title || !description) {
        announce("Preencha titulo e descricao para adicionar um novo filme.");
        return;
    }

    moviesList.insertAdjacentHTML("beforeend", getMovieTemplate(title, description));
    announce(`${title} foi adicionado a lista de filmes.`);
    movieForm.reset();
    document.getElementById("movie-title").focus();
});
