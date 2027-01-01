/* eslint-disable @typescript-eslint/no-extraneous-class */
import { RandomNumberGenerator } from "../utility-classes/randomizers.js";
import { randBetween } from "./rand-between.js";

export class ArrayUtils {
  static removeElement<T>(array: T[], element: T): undefined | T {
    const indexToRemove = array.indexOf(element);
    if (indexToRemove !== -1) {
      return array.splice(indexToRemove, 1)[0];
    }
  }

  static getExpectedAtIndex<T>(array: T[], index: number) {
    const value = array[index];
    if (value === undefined) {
      throw new Error("Expected value not found in array at provided index");
    }

    return value;
  }

  /** Randomizes the order of the array in place */
  static shuffle<T>(array: T[], rng: RandomNumberGenerator) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(rng.roll() * (i + 1));
      const toSwap = array[j]!;
      array[j] = array[i]!;
      array[i] = toSwap;
    }
    return array;
  }

  static chooseRandom<T>(arr: T[], rng: RandomNumberGenerator): Error | T {
    if (arr.length < 1) return new Error("Array is empty");
    const randomIndex = randBetween(0, arr.length - 1, rng);
    const randomMember = arr[randomIndex];
    if (randomMember === undefined) return new Error("Somehow randomly chose undefined from array");
    return randomMember;
  }

  static chooseWeighted<T extends { weight: number }>(
    items: readonly T[],
    rng: RandomNumberGenerator
  ): T | undefined {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) {
      return undefined;
    }

    let roll = rng.roll() * totalWeight;
    for (const item of items) {
      roll -= item.weight;
      if (roll < 0) {
        return item;
      }
    }

    return items[items.length - 1];
  }

  static createFilledWithSequentialNumbers(length: number, start: number) {
    return Array.from({ length: length || 0 }, (_, i) => i + start);
  }

  static overlaps(a: string[], b: string[]): boolean {
    const setA = new Set(a);
    for (const v of b) {
      if (setA.has(v)) return true;
    }
    return false;
  }

  static combinePredicates<T>(...predicates: ((item: T) => boolean)[]) {
    return (item: T) => predicates.every((p) => p(item));
  }

  static indexIsWithinBounds<T>(array: T[], index: number): boolean {
    return index >= 0 && index < array.length;
  }

  static average(numbers: number[]) {
    if (numbers.length === 0) {
      throw new Error("empty array");
    }
    return numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
  }

  static max(numbers: number[]) {
    return numbers.reduce((max, value) => Math.max(max, value), -Infinity);
  }
}
