// Utility functions for authentication

/**
 * Generate ptqrtoken from qrsig
 * This is a hash function used by QQ login system
 */
export function getPtqrToken(qrsig) {
    let hash = 0;
    for (let i = 0; i < qrsig.length; i++) {
        hash += (hash << 5) + qrsig.charCodeAt(i);
    }
    return hash & 0x7fffffff;
}

