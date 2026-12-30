// Usado pelo app e por scripts/motores.mjs: os dois precisam compilar com exatamente as mesmas opções.
export const PRONTOS = '#include <iostream>\n#include <string>\n#include <vector>\n#include <map>\n#include <algorithm>\n';
export const OPCOES = ['-std=c++20', '-O0', '-fno-exceptions', '-Xclang', '-fno-pch-timestamp'];
