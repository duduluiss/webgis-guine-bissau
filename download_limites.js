const fs = require('fs');
const path = require('path');
const query_overpass = require('query-overpass');

async function fetchOverpassGeoJSON(query) {
    return new Promise((resolve, reject) => {
        query_overpass(query, (error, data) => {
            if (error) {
                return reject(error);
            }
            resolve(data);
        });
    });
}

async function main() {
    const desktopPath = path.join(process.env.USERPROFILE, 'Desktop', 'Guine_Bissau_Limites');
    if (!fs.existsSync(desktopPath)) {
        fs.mkdirSync(desktopPath, { recursive: true });
    }

    const queries = {
        'pais': `
            [out:json];
            relation["ISO3166-1"="GW"]["admin_level"="2"];
            out body;
            >;
            out skel qt;
        `,
        'regioes': `
            [out:json];
            area["ISO3166-1"="GW"]->.a;
            relation["admin_level"="4"](area.a);
            out body;
            >;
            out skel qt;
        `,
        'setores': `
            [out:json];
            area["ISO3166-1"="GW"]->.a;
            relation["admin_level"="6"](area.a);
            out body;
            >;
            out skel qt;
        `
    };

    for (const [name, query] of Object.entries(queries)) {
        console.log(`Baixando dados para: ${name}...`);
        try {
            const geojson = await fetchOverpassGeoJSON(query);
            const filePath = path.join(desktopPath, `${name}.geojson`);
            fs.writeFileSync(filePath, JSON.stringify(geojson, null, 2));
            console.log(`Salvo: ${filePath}`);
        } catch (error) {
            console.error(`Erro ao processar ${name}:`, error);
        }
    }
}

main();
