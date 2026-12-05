/**
 * Advent of Code solution 2026/day02
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day02 {

        const cpos = "roygbv".split("").reduce((d:Record<string,number>,e:string,i:number):Record<string, number> => {
            d[e] = i;
            return d;
        }, {});

        const countSteps = (input:string):number => {
            const chars = input.split("");
            let prev="r";  
            let cnt = 0;
            let ch:string | undefined;          
            while(ch = chars.shift()) {
                cnt += 1 + (cpos[ch] - cpos[prev] + 5) % 6;
                prev = ch;
            }
            return cnt;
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

            let line = input[0];
            if (part === Part.Two) {
                const elts = line.split("");
                elts.sort((c1,c2) => c1 === "v" ? -1 : c2 === "v" ? 1 : c1 === "b" ? -1 : c2 === "b" ? 1 : c1 === "g" ? -1 : c2 === "g" ? 1 : c1 === "y" ? -1 : c2 === "y" ? 1 : c1 === "o" ? -1 : 1);
                line = elts.join("");
            }
            console.log(line);

            return countSteps(line); 

        }, "2026", "day02", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        0
    );
}