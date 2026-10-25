/**
 * Advent of Code solution 2022/day22
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day22 {

    const parseInstructions = (line: string) => line.matchAll(/(R|L|\d+)/g);

    const getDim = (grid: string[]) => {
        const lineLength = Math.max(...grid.map(l => l.length));
        if (lineLength / grid.length === .75)
            return [4, 3, lineLength / 3,];
        if (grid.length / lineLength === .75)
            return [3, 4, lineLength / 4,];
        return [3, 3, lineLength / 3,];
    };

    class RotatedPlane {
        plane: CubePlane;
        // rotations: 0 = no rotation, 1 = 90deg clockwise, 2 = 180deg, 3 = 90deg counter-clockwise
        rotations: number;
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

    const buildCube = (grid: string[]): CubePlane[] => {
        /***
         * Construct a length 6 array of named cubeplanes, each containing references to their 4 neighbouring
         * planes and the number of relative rotations.
         */

        // step 0: initialize helper variables
        const [dimy, dimx, size] = getDim(grid);
        const map = Utils.multiDimArray([dimy, dimx], coord => {
            return ![" ", undefined].includes(grid[coord[0]*size][coord[1]*size]);
        });
        const letters = "ABCDEF".split("");

        // step 1: create 2D grid with cube planes
        const cubePlanes: CubePlane[][] = Utils.multiDimArray([map.length, map[0].length], coord => map[coord[0]][coord[1]] ? new CubePlane(letters.shift(), [coord[0]*size, coord[1]*size], grid.slice(coord[0]*size, (coord[0]+1)*size).map(line => line.slice(coord[1] * size, (coord[1] + 1) * size))) : null);
        
        // step 2: link cube planes neigbouring at the input flat grid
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

        // step 3: link remaining neighbours by deduction
        const planes = cubePlanes.reduce((arr, prow) => {
            return arr.concat(...prow.filter(p => !!p));
        }, []);
        let progress = true;
        while (progress) {
            progress = false;
            const inferenceDirs = ["WN","NE","ES","SW"];
            planes.forEach((plane) => {
                inferenceDirs.forEach((id) => {
                    const leftPlane = plane.neighbours[id[0]];
                    const rightPlane = plane.neighbours[id[1]];
                    if (!leftPlane || !rightPlane)
                        return;
                    const rightsSide = "NESW"[("NESW".indexOf(id[0]) - rightPlane.rotations + 4) % 4];
                    const leftsSide = "NESW"[("NESW".indexOf(id[1]) - leftPlane.rotations + 4) % 4];
                    if (leftPlane.plane.neighbours[leftsSide] === undefined) {
                        leftPlane.plane.neighbours[leftsSide] = new RotatedPlane(rightPlane.plane, (rightPlane.rotations - leftPlane.rotations - 1 + 4) % 4);
                        rightPlane.plane.neighbours[rightsSide] = new RotatedPlane(leftPlane.plane, (leftPlane.rotations - rightPlane.rotations + 1 + 4) % 4);
                        progress = true;
                    }
                });
            });
        }
        return planes;
    }

    class Cursor {
        plane: CubePlane;
        pos: Array<number>;
        facing: Array<number>;
        constructor(plane: CubePlane, pos: Array<number>, facing: Array<number>) {
            this.plane = plane;
            this.pos = pos;
            this.facing = facing;
        }
        get gridSize(): number {
            return this.plane.subgrid.length;
        }
    }

    const scoutPlane = (cursor: Cursor, side: string): Cursor => {
        const sideRotPlane = cursor.plane.neighbours[side];
        if (!sideRotPlane)
            throw "??";
        let dpos = [[(cursor.pos[0] + cursor.facing[0] + cursor.gridSize) % cursor.gridSize, (cursor.pos[1] + cursor.facing[1] + cursor.gridSize) % cursor.gridSize]];
        const translator = [[-1 * (cursor.gridSize-1) / 2, -1 * (cursor.gridSize-1) / 2]];
        dpos = dpos.translate(translator);
        let dfacing = [cursor.facing.slice(0)];        
        const rotator = [[0, 1], [-1, 0]];
        for (let i=0; i<sideRotPlane.rotations; i++) {
            dfacing = dfacing.mproduct(rotator).transpose();
            dpos = dpos.mproduct(rotator).transpose();
        }
        dpos = dpos.translate(translator.scale(-1));
        return new Cursor(sideRotPlane.plane, dpos[0], dfacing[0]);
    }

    const setSteps = (cursor: Cursor, steps: number) => {
        if (steps === 0)
            return;
        let dpos = [cursor.pos[0] + cursor.facing[0], cursor.pos[1] + cursor.facing[1]];
        let dfacing = cursor.facing;
        let dplane = cursor.plane;
        if (dpos.some(p => [-1, cursor.gridSize].includes(p)))
        {
            let side: string;
            if (dpos[0] === -1) {
                side = "N";
            } else if (dpos[0] === cursor.gridSize) {
                side = "S";
            } else if (dpos[1] === -1) {
                side = "W";
            } else {
                side = "E";
            }
            const precursor = scoutPlane(cursor, side);
            dpos = precursor.pos;
            dfacing = precursor.facing;
            dplane = precursor.plane;
        }
        if (dplane.subgrid[dpos[0]][dpos[1]] === "#")
            return;
        cursor.plane = dplane;
        cursor.facing = dfacing;
        cursor.pos = dpos;
        setSteps(cursor, steps-1);
    }

    const cubeWalk = (cursor: Cursor, instruction: string) => {
        switch (instruction) {
            case "R":
                cursor.facing = [cursor.facing].mproduct([[0, -1], [1, 0]]).transpose()[0];
                break;
            case "L":
                cursor.facing = [cursor.facing].mproduct([[0, 1], [-1, 0]]).transpose()[0];
                break;
            default:
                const steps = parseInt(instruction);
                setSteps(cursor, steps);
        }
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
            const cube = buildCube(chunks[0]);

            const cursor = new Cursor(cube[0], [0 ,0], [0, 1]);

            const instructions = Array.from(parseInstructions(chunks[1][0])).map(v => v[0]);
            instructions.forEach(instruction => {
                cubeWalk(cursor, instruction);
            });

            const facingNum = cursor.facing[1] === 1 ? 0 : cursor.facing[0] === 1 ? 1 : cursor.facing[1] === -1 ? 2 : 3;
            const answer = 1000 * (cursor.plane.topleft[0] + cursor.pos[0] + 1) + 4 * (cursor.plane.topleft[1] + cursor.pos[1] + 1) + facingNum;
            return answer;

        }, "2022", "day22", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        0
    );
}