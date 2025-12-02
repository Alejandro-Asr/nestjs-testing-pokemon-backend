import { sum } from './sum.helper';

describe('sum.helper', () => {
  it('should return the sum of two numbers', () => {
    // AAA
    // Arrange
    const a = 5;
    const b = 3;
    // Act
    const result = sum(a, b);
    // Assert
    expect(result).toBe(a + b);
  });
});
