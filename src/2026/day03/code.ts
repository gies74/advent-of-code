/**
 * Advent of Code solution 2026/day03
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day03 {

    Utils.main(
        /**
         * Main entry point of this day's code
         * @param input this day's input
         * @param part report answer for either part one or two
         * @param example example number (where 0 means: input containss actual puzzle input)
         * @returns sought answer of given puzzle part
         */
        (input: string[], part: Part, example: number = 0) => {

            const grid = input.map(l => l.split(""));

            let cntSquare = 0;
            let cntRotSquare = 0;
            for (var i=0;i<grid.length-1;i++) {
                for (var j=0;j<grid[0].length-1;j++) {
                    if (grid[i][j] !== "#") {
                        // left-top
                        continue;
                    }
                    if (part === Part.One) {
                        for (var k=1;k<Math.min(grid.length-i, grid[0].length-j);k++) {
                            // left-bottom && right-top && right-bottom
                            cntSquare += grid[i+k][j] === "#" && grid[i][j+k] === "#" && grid[i+k][j+k] === "#" ? 1 : 0;
                        }
                    } else {
                        for (var k=1;k<Math.min(grid.length-i, grid[0].length-j);k++) {
                            for (var x=0; x < k;x++) {
                                if (i+k+x >= grid.length || j-x < 0)
                                    continue;
                                cntRotSquare += grid[i+k-x][j-x] === "#" && grid[i+x][j+k-x] === "#" && grid[i+k+x][j+k-2 * x] === "#" ? 1 : 0;
                            }
                        }
                    }
                }
            }

            
            return part === Part.One ? cntSquare : cntRotSquare;
        }, "2026", "day03", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        2
    );
}