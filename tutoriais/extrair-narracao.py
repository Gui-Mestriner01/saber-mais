#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Tira as falas dos roteiros dos tutoriais e monta o texto de narração.

As legendas dos vídeos estão nas chamadas v.diz('...') dos roteiros. Aqui elas
saem limpas (sem as marcações <b>), na ordem, com o tempo que cada uma fica na
tela — que é o mesmo cálculo que o tutorial-motor.mjs usa para esperar.
"""
import json
import os
import re
import sys

ROT = '/mnt/user-data/uploads/saber-mais/tutoriais'
SAI = '/mnt/user-data/outputs/narracao'

# Qual roteiro gera qual vídeo, e a duração real da gravação (segundos).
VIDEOS = [
    ('9-conta-e-senha',             'tut-9-conta.mjs',           None,          142, 'Criar a sua conta'),
    ('1-criar-sala',                'tut-1-criar-sala.mjs',      None,          125, 'Criar a sua primeira sala'),
    ('2-criar-atividade',           'tut-2-criar-atividade.mjs', None,          117, 'Criar uma atividade'),
    ('7-tipos-de-atividade',        'tut-7-tipos.mjs',           None,           93, 'Os tipos de atividade'),
    ('6-pintura-computador',        'tut-6-pintura.mjs',         'computador',  277, 'Atividade de pintura, do começo ao fim'),
    ('8-biblioteca',                'tut-8-biblioteca.mjs',      None,           82, 'Aproveitar atividades prontas'),
    ('4-relatorios',                'tut-4-relatorios.mjs',      None,          105, 'Ver como a turma foi'),
    ('5-modo-ao-vivo',              'tut-5-ao-vivo.mjs',         None,          131, 'Aula ao vivo, a turma toda junta'),
    ('3-aluno-responde-celular',    'tut-3-aluno.mjs',           None,          125, 'Como a criança entra, pelo celular'),
    ('3-aluno-responde-computador', 'tut-3-aluno.mjs',           None,          126, 'Como a criança entra, pelo computador'),
    ('6-pintura-celular',           'tut-6-pintura.mjs',         'celular',     119, 'Como a criança pinta, pelo celular'),
]

# Dois jeitos de uma fala aparecer no roteiro:
#   v.diz('texto', extra)            — o normal
#   await passear('tipo', 'texto')   — só no tut-7, que repete o mesmo passo
PADRAO_DIZ = re.compile(r"v\.diz\(\s*(['\"])(.*?)(?<!\\)\1\s*(?:,\s*(\d+))?\s*\)", re.S)
PADRAO_PASSEAR = re.compile(
    r"passear\(\s*(['\"]).*?(?<!\\)\1\s*,\s*(['\"])(.*?)(?<!\\)\2\s*\)", re.S)


def limpar(t):
    """Tira as marcações de negrito e normaliza os espaços."""
    t = t.replace("\\'", "'").replace('\\"', '"')
    t = re.sub(r'</?b>', '', t)
    t = re.sub(r'<[^>]+>', '', t)
    return re.sub(r'\s+', ' ', t).strip()


def segundos_na_tela(texto, extra):
    """Mesmo cálculo do motor: 55 ms por caractere, entre 1,8 s e 6 s."""
    ms = min(6000, max(1800, len(texto) * 55)) + (extra or 0)
    return round(ms / 1000, 1)


def falas_do_roteiro(arquivo, variante):
    """As falas na ordem. Em tut-6 o roteiro tem dois caminhos (celular e
    computador) dentro de if/else — aqui fica só o do vídeo pedido."""
    bruto = open(os.path.join(ROT, arquivo), encoding='utf-8').read()

    if variante:
        # O trecho "if (!celular) { ... }" só vale para a versão computador,
        # e o "if (celular) { ... } else { ... }" separa os dois finais.
        linhas = bruto.split('\n')
        fica, nivel, pulando = [], None, False
        for ln in linhas:
            if re.match(r'^if \(!celular\) \{', ln):
                pulando = (variante == 'celular'); nivel = 0
                if pulando: continue
            elif re.match(r'^if \(celular\) \{', ln):
                pulando = (variante != 'celular'); nivel = 0
                if pulando: continue
            elif re.match(r'^\} else \{', ln) and nivel is not None:
                pulando = not pulando; nivel = 0; continue
            elif re.match(r'^\}', ln) and nivel is not None:
                pulando, nivel = False, None; continue
            if not pulando:
                fica.append(ln)
        bruto = '\n'.join(fica)

    achados = []
    for m in PADRAO_DIZ.finditer(bruto):
        achados.append((m.start(), limpar(m.group(2)), int(m.group(3) or 0)))
    for m in PADRAO_PASSEAR.finditer(bruto):
        achados.append((m.start(), limpar(m.group(3)), 0))
    achados.sort(key=lambda x: x[0])   # na ordem em que aparecem no roteiro

    return [{'texto': t, 'tela': segundos_na_tela(t, e)} for _, t, e in achados if t]


def main():
    os.makedirs(SAI, exist_ok=True)
    resumo, total_falas = [], 0

    for nome, roteiro, variante, duracao, titulo in VIDEOS:
        falas = falas_do_roteiro(roteiro, variante)
        total_falas += len(falas)
        legenda_total = round(sum(f['tela'] for f in falas))

        linhas = [
            f'{titulo.upper()}',
            f'(vídeo {nome}.mp4 — {duracao // 60}min{duracao % 60:02d})',
            '',
            'Leia pausado, com uma pequena pausa entre as frases.',
            '',
        ]
        for i, f in enumerate(falas, 1):
            linhas.append(f'{i}. {f["texto"]}')
        linhas += ['', f'— {len(falas)} frases, cerca de {legenda_total}s de fala num vídeo de {duracao}s.']

        with open(os.path.join(SAI, f'{nome}.txt'), 'w', encoding='utf-8') as fh:
            fh.write('\n'.join(linhas) + '\n')

        # só o texto corrido, para colar de uma vez no gerador de voz
        with open(os.path.join(SAI, f'{nome}-corrido.txt'), 'w', encoding='utf-8') as fh:
            fh.write('\n\n'.join(f['texto'] for f in falas) + '\n')

        resumo.append({'video': nome, 'titulo': titulo, 'falas': len(falas),
                       'fala_s': legenda_total, 'video_s': duracao})

    print(json.dumps({'videos': len(VIDEOS), 'falas': total_falas, 'resumo': resumo},
                     ensure_ascii=False, indent=1))


if __name__ == '__main__':
    sys.exit(main())
