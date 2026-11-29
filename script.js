// Lógica para el menú de hamburguesa
document.addEventListener("DOMContentLoaded", ()=>{
    let hmbButton = document.querySelector(".hmb-button");
    let navNode = document.querySelector("header nav");
    hmbButton.addEventListener("click", (e)=>{
        e.preventDefault();
        e.stopPropagation();
        navNode.classList.toggle("hidden");
    });
});
