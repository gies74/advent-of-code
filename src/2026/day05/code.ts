/**
 * Advent of Code solution 2026/day05
 * (c) 2022-2024 Gies Bouwman
 * gies.bouwman@alliander.com
 * All rights reserved.
 */

import { Part, Utils } from "../../generic";

namespace day05 {

    interface Executor {
        process(input: number): number;
    }

    class ReplaceOperator implements Executor {

        fromDigit: RegExp;
        toDigit: string;
        constructor(button:string) {
            this.fromDigit = new RegExp(button[0], "g");
            this.toDigit = button[3];
        }

        process(input: number): number {
            const out = parseInt(String(input).replace(this.fromDigit, this.toDigit));
            return out;
        }

    }

    class AppendNumberOperator implements Executor {

        appendDigit: number;
        part: Part;
        constructor(button:string, part: Part) {
            this.appendDigit = parseInt(button);
            this.part = part;
        }

        process(input: number): number {
            if (input === 0) {
                return this.appendDigit;
            }
            const out = parseInt(`${input}${this.appendDigit}`);
            if (this.part === Part.Two && out.toString().length > 4)
                return input;
            return out;
        }

    }

    class MultiplyOperator implements Executor {

        factor: number;
        part: Part;
        constructor(button:string, part: Part) {
            this.factor = parseInt(button[1]);
            this.part = part;
        }

        process(input: number): number {
            const out = input * this.factor;
            if (this.part === Part.Two && out.toString().length > 4)
                return input;
            return out;
        }

    }

    class DivideOperator implements Executor {

        quotient: number;
        constructor(button:string) {
            this.quotient = parseInt(button[1]);
        }

        process(input: number): number {
            const out = Math.floor(input / this.quotient);
            return out;
        }

    }

    class OctalOperator implements Executor {

        part: Part;
        constructor(part: Part) {
            this.part = part;
        }
        process(input: number): number {
            const out = parseInt(input.toString(8));
            if (this.part === Part.Two && out.toString().length > 4)
                return input;
            return out;
        }

    }

    class BackspaceOperator implements Executor {

        process(input: number): number {
            const inStr = input.toString()
            if (inStr.length === 1) {
                return 0;
            }
            const out = parseInt(inStr.substring(0, inStr.length - 1));
            return out;
        }

    }    

    const parseInput = (opStrs: string[], part: Part): Executor[] => {
        let opStr: undefined | string;
        const operators: Executor[] = [];
        while (opStr = opStrs.shift()) {
            opStr = opStr.replace(/[\[\]]/g, "");
            if (/->/.test(opStr)) {
                operators.push(new ReplaceOperator(opStr));
                continue;
            }
            if (/^\d$/.test(opStr)) {
                operators.push(new AppendNumberOperator(opStr, part));
                continue;
            }
            if (/^\*\d$/.test(opStr)) {
                operators.push(new MultiplyOperator(opStr, part));
                continue;
            }
            if (/^\/\d$/.test(opStr)) {
                operators.push(new DivideOperator(opStr));
                continue;
            }
            if (/^oct$/.test(opStr)) {
                operators.push(new OctalOperator(part));
                continue;
            }
            if (/^bksp$/.test(opStr)) {
                operators.push(new BackspaceOperator());
                continue;
            }
            throw `Unkown operator? ${opStr}`;
        }
        return operators;
    }

    const applyOperators = (numbers: Set<number>, operators: Executor[]) => {
        const nums = [...numbers];
        for (var num of nums) {
            for (var operator of operators) {
                const backtrack = operator.process(num);
                numbers.add(backtrack);
            }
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

            const operators = parseInput(input[0].split(" "), part);
            const reachable = new Set([0]);

            if (part === Part.One) {
                Array(3).fill(null).forEach(_ => applyOperators(reachable, operators));
            } else {
                let reachableSize = 0;
                while (reachable.size > reachableSize) {
                    reachableSize = reachable.size;
                    applyOperators(reachable, operators);
                }
            }

            const reachArr = [...reachable];
            reachArr.sort((a,b) => a - b);

            return Utils.sum(reachArr);

        }, "2026", "day05", 
        // set this switch to Part.Two once you've finished part one.
        Part.Two, 
        // set this to N > 0 in case you created a file called input_exampleN.txt in folder data/YEAR/DAY
        0
    );
}