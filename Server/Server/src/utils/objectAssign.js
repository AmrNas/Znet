const assign = (obj, target) => {
    const updates = Object.fromEntries(
        Object.entries(obj).filter(([_, value]) => value != null)
    );

    return Object.assign(target, updates);
}

module.exports = assign;