/**
 * Advent of Code solution 2026/day04
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day04 {

    const splitNchunks = (line: string, n: number): string[] => {
        const result:string[] = [];
        while (line.length) {
            result.push(line.substring(0, n));
            line = line.substring(n);
        } 
        return result;
    };

    const haveConflicts = (chunks:string[]): boolean => {
        let pattern = Array(chunks[0].length).fill("?");
        let chunk: string[] | undefined;
        while (chunk = chunks.shift()?.split("")) {
            for (var j=0; j<chunk.length;j++) {
                if (pattern[j] === "?") {
                    pattern[j] = chunk[j];
                    continue;
                }
                if (chunk[j] === "?" || pattern[j] === chunk[j]) {
                    continue;
                }
                // conflict!
                return true;
            }            
        }
        // all chunks unifiable, no conflict
        return false;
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

            if (part === Part.Two) {
                input = [input.join("")];
            }

            let costs = 0;

            input.forEach(line => {
                for(var len=1; len<=line.length; len++) {
                    const chunks = splitNchunks(line, len);
                    if (!haveConflicts(chunks)) {
                        costs += len;
                        break;
                    }
                }
            })

            return costs;

        }, "2026", "day04", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        0
    );
}