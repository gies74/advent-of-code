/**
 * Advent of Code solution 2026/day01
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day01 {

    Utils.main(
        /**
         * Main entry point of this day's code
         * @param input this day's input
         * @param part report answer for either part one or two
         * @param example example number (where 0 means: input containss actual puzzle input)
         * @returns sought answer of given puzzle part
         */
        (input: string[], part: Part, example: number = 0) => {

            const idDict = input.reduce((d:Record<string, number>,e:string):Record<string,number> => {
                d[e] = (d[e] || 0) + 1;
                return d;
            }, {});
            const sortedKeys = Object.entries(idDict).sort((e1, e2) => e1[1] - e2[1]).map(e => parseInt(e[0]));
            const top3 = (part === Part.One) ? sortedKeys.slice(sortedKeys.length - 3) : sortedKeys.slice(0, 3);
            return top3.reduce((p,e) => p * e, 1);

        }, "2026", "day01", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        0
    );
}