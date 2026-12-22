// Shared picture helper. Every game picture is an AI cartoon image in art/.
function pic(name) {
  const file = name === "fire-truck" || name === "jeep" ? name + ".png" : name + ".jpg";
  return `<img class="game-pic" src="art/${file}" alt="" draggable="false">`;
}
