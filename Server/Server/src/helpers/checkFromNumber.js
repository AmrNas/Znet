const isPositive = (number) => {
    return (number > 0);
}

const isNegative = (number) => {
    return (number < 0);
}

const isPositiveOrZero = (number) => {
    return (number >= 0);
}

const isNegativeOrZero = (number) => {
    return (number <= 0);
}

const isZero = (number) => {
    return (number === 0)
}

module.exports = {
    isNegative,
    isNegativeOrZero,
    isPositive,
    isPositiveOrZero,
    isZero
}