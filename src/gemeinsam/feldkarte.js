/* ---------- Feld auf der Karte ----------
   Macht aus einem Feld wie JO62 einen Link zu OpenStreetMap. Erst der Klick ruft die fremde Seite auf, übergeben wird nur die Lage des Feldes.
   Ein Feld ist 2 Grad breit und 1 Grad hoch. Die Karte zeigt es ganz, die Markierung sitzt in der Mitte. ctr() kommt aus der App. */
function feldLink(g){const m=ctr(g);if(!m)return g||'';const[b,l]=m;
  return mk('a',{className:'feld raw',textContent:g,target:'_blank',rel:'noopener noreferrer',href:`https://www.openstreetmap.org/?minlon=${l-1}&minlat=${b-.5}&maxlon=${l+1}&maxlat=${b+.5}&mlat=${b}&mlon=${l}`,
    title:`Feld ${g} auf der Karte öffnen. Die Station ist irgendwo in diesem Gebiet, die Markierung ist nur die Mitte.`})}
/* Zeile mit einem Feld darin. Neu aufgebaut wird sie nur bei einer Änderung, sonst ginge ein Klick ins Leere. */
function feldZeile(el,vor,g,nach){const k=[vor,g,nach].join('|');if(el.feldZeile===k)return;el.feldZeile=k;
  el.replaceChildren(...[vor&&vor+(g?'  ':''),feldLink(g),nach&&'  '+nach].filter(Boolean))}
