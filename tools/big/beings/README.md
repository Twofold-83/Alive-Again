# Creatures as finished pictures

Packs of creatures that came in already painted. `node tools/make-big.js` takes every pack folder here as it is
(never shaded, outlined or doubled) and adds its creatures to the library: their pictures go to `public/px/`, their
entries to `public/px/index.json`.

A pack is a folder with a `list.json` and a `px/` folder:

    list.json   { categories: [ { id: 'be-<setting>', label, group: 'char', items: [
                    { slug, name, w, h, solid, v: { side: [w, h], used: [w, h], sideUsed: [w, h], down: [w, h] } } ] } ] }
    px/<slug>.png             the creature as it stands
    px/<slug>.side.png        turned a quarter
    px/<slug>.used.png        roused (it may move: an animated PNG is copied byte for byte and plays as it is)
    px/<slug>.side.used.png   roused and turned
    px/<slug>.down.png        fallen: lying on the floor, beaten

Sizes in `list.json` are in doll pixels; a picture is a whole number of pixels (1 to 4) to each doll pixel, the same
for all its pictures (`res` in `index.json`), centred on the body and standing on its bottom row. A category named
`be-<id of a setting>` belongs to that setting (`public/shared/environments.js`) and is offered first among its
kinds. A slug that is drawn anywhere else is refused: one name, one thing.

The creatures have no back of their own: turned away they are shown as their front mirrored, until backs are drawn
(`docs/ART-QUEUE.md` §8).

## beings-1

500 creatures, fifty for each of the ten haunted settings, with every picture above. Their category ids were
renamed to the ids of the settings (the pack called Cul-de-sac dream `be-boilerdream`, Fog rowhouse
`be-puzzleattic`, Backroad farmhouse `be-bonefarm`, October 31st `be-october31`, Arctic outpost `be-iceoutpost`,
Backwoods cabin `be-rootcellar`, Mining tug `be-deeptug`, Fog harbour `be-fogharbor`), and their labels to the
names of the settings; their slugs are as the pack had them. The pack's own installer was not used.

Retouched since: the print on the postcard tourist's shirt (`fogharbor-postcard-tourist`, all five pictures, every
frame) was a scatter of red crosses; each is now a round blossom of the same size and place, with a pale heart
(December).
