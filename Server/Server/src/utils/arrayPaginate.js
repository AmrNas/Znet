const arrayPaginate = (array, page) => {
    const arr = [...array];

    const limit = 15;

    const counts = arr.length;
    const pages = Math.ceil(counts / limit);

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = arr.slice(start, end);

    return {
        total: counts,
        page,
        pages,
        isNext: page < pages,
        isPrevious: page > 1,
        data
    }
}

module.exports = arrayPaginate;