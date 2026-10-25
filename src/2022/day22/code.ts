/**
 * Advent of Code solution 2022/day22
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day22 {

    const getDim = (grid: string[]) => {
        const lineLength = Math.max(...grid.map(l => l.length));
        if (lineLength / grid.length === .75)
            return [4, 3, lineLength / 3,];
        if (grid.length / lineLength === .75)
            return [3, 4, lineLength / 4,];
        return [3, 3, lineLength / 3,];
    };

    class RotatedPlane {
        rotations: number;
        plane: CubePlane;
        constructor(plane: CubePlane, rotations:number = 0) {
            this.plane = plane;
            this.rotations = rotations;
        }
        toString() {
            return `${this.plane.name} ${this.rotations}`;
        }
    }

    class CubePlane {
        name: string;
        topleft: number[];
        subgrid: string[];
        neighbours: Partial<Record<string, RotatedPlane>> = {};
        constructor (name: string, topleft: number[], subgrid: string[]) {
            this.name = name;
            this.topleft = topleft;
            this.subgrid = subgrid;
        }
        toString() {
            return `[${this.name}] ` + Object.entries(this.neighbours).map(([d, rp]) => `${d}: ${rp}`).join("; ");
        }
    }

    const buildCube = (map: boolean[][], size: number, grid: string[]) => {
        const letters = "ABCDEF".split("");
        const cubePlanes: CubePlane[][] = Utils.multiDimArray([map.length, map[0].length], coord => map[coord[0]][coord[1]] ? new CubePlane(letters.shift(), [coord[0]*size, coord[1]*size], grid.slice(coord[0]*size, (coord[0]+1)*size).map(line => line.slice(coord[1] * size, (coord[1] + 1) * size))) : null);
        const offsets: Record<string, number[]> = Utils.multiDimOffsets(2, true).reduce((d, e, i) => {
            d["WNSE"[i]] = e;
            return d;
        }, {});
        cubePlanes.forEach((row, rn) => {
            row.forEach((plane, cn) => {
                if (!plane)
                    return;
                Object.entries(offsets).forEach(entry => {
                    const [dy, dx] = [rn + entry[1][0], cn + entry[1][1]];
                    if (dy < 0 || dy >= cubePlanes.length || dx < 0 || dx >= row.length ||  cubePlanes[dy][dx] === null)
                        return;
                    const neighbour = cubePlanes[dy][dx];
                    plane.neighbours[entry[0]] = new RotatedPlane(neighbour);
                });
            });
        });
        const planes = cubePlanes.reduce((arr, prow) => {
            return arr.concat(...prow.filter(p => !!p));
        }, []);
        let progress = true;
        while (progress) {
            progress = false;
            const inferenceDirs = {"WN":1,"WS":-1,"NE":1,"SE":-1};
            planes.forEach((plane, idx) => {
                const ns = Object.entries(plane.neighbours);
                for (var i=0; i<ns.length; i++) {
                    for (var j=0; j<ns.length; j++) {
                        if (i===j)
                            continue;
                        Object.entries(inferenceDirs).forEach(([id,rot]) => {
                            if (ns[i][0] === id[0] && ns[j][0] === id[1])  {
                                const g = plane;
                                const rotp1 = ns[i][1];
                                const rotp2 = ns[j][1];
                                if (!rotp1 || !rotp2)
                                    throw "this shouldnt happen";
                                const wdir0 = "NESW"[("NESW".indexOf(id[0]) - rotp2.rotations + 4) % 4];
                                const wdir1 = "NESW"[("NESW".indexOf(id[1]) - rotp1.rotations + 4) % 4];
                                if (rotp1.plane.neighbours[wdir1] === undefined) {
                                    rotp1.plane.neighbours[wdir1] = new RotatedPlane(rotp2.plane, (rotp2.rotations - rotp1.rotations - rot + 4) % 4);
                                    rotp2.plane.neighbours[wdir0] = new RotatedPlane(rotp1.plane, (rotp1.rotations - rotp2.rotations + rot + 4) % 4);
                                    progress = true;
                                }
                            }
                        });
                    }
                }
            });
        }
        return planes;
    }

    Utils.main(
        /**
         * Main entry point of this day's code
         * @param input this day's input
         * @param part report answer for either part one or two
         * @param example example number (where 0 means: input containss actual puzzle input)
         * @returns sought answer of given puzzle part
         */
        (input: string[], part: Part, example: number = 0) => {

            const chunks = Utils.splitInput(input);
            const [dimy, dimx, size] = getDim(chunks[0]);
            const small = Utils.multiDimArray([dimy, dimx], coord => {
                return ![" ", undefined].includes(chunks[0][coord[0]*size][coord[1]*size]);
            });
            const cube = buildCube(small, size, chunks[0]);

            return 0;

        }, "2022", "day22", 
        // set this switch to Part.Two once you've finished part one.
        Part.One, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        1
    );
}