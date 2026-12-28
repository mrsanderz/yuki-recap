#!/usr/bin/env python3
"""The four riders of the pixel look. Usage: riders.py <out folder>. The poses follow the riders of the other look (see CREDITS.md)."""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from kit import *

def pole(f, a, b, basket=None, col='c8d2e4'):  # one pixel wide; image() puts the ink around it
    f.line([a, b], col); x, y = basket or b; f.line([(x - 1, y - 1), (x + 1, y + 1)], '303d58', 2) if basket else None

def helmet(f, x, y, r, mat, turn=0):
    m = f.put(f.oval(x, y, r, r * .98), mat, vol=r * 1.1, cuts=(-.5, -.05, .7)); return m

def ski1():
    f = Fig(132, 97)
    pole(f, (32, 42), (1, 77), (5, 71)); pole(f, (99, 58), (129, 79), (123, 75))
    # skis: the far one first
    a = f.poly([(12, 82), (18, 82), (30, 86.5), (36, 89.5), (37.5, 92.5), (35, 96), (31, 96.5), (26, 94), (13, 86)]); f.put(a, 'grey', vol=2, tilt=.25); f.put(a & f.poly([(27, 80), (40, 80), (40, 100), (25, 100)], 0), 'orange', ink=0, vol=3, tilt=.2)
    b = f.poly([(30, 83.5), (46, 87), (64, 88), (71, 87), (75.5, 90), (74, 94), (67, 96), (56, 93.5), (36, 89.5)]); f.put(b, 'grey', vol=2, tilt=.25); f.put(b & f.poly([(64, 80), (80, 80), (80, 100), (62.5, 100)], 0), 'orange', ink=0, vol=3, tilt=.2)
    f.line([(66, 90), (69, 92), (72, 90)], 'ffffff', on=b); f.line([(69, 92), (69, 93)], 'ffffff', on=b); f.line([(30, 91), (32, 93), (34, 91)], 'ffffff', on=a)
    # boots, legs
    f.put(f.poly([(15, 82), (19, 76), (24, 73), (32, 79), (31, 88), (21, 87)]), 'white', vol=4); f.line([(18, 80), (28, 86)], '1b2438'); f.line([(21, 77), (30, 82)], '1b2438')
    L = f.poly([(51, 50), (62, 50), (63, 60), (57, 68), (46, 77), (37, 81), (31, 83.5), (26, 79), (21, 74.5), (30, 68.5), (40, 63.5), (47, 61), (50, 56)]); f.put(L, 'navy', vol=8, tilt=.05)
    f.put(f.poly([(36, 84), (39, 80), (44, 78), (51, 81), (53, 88), (44, 88.5)]), 'white', vol=4); f.line([(38, 83), (50, 85)], '1b2438'); f.line([(41, 80), (51, 82)], '1b2438')
    R = f.poly([(57, 52), (68, 51), (79, 53), (80, 60), (77, 67), (72.5, 71), (70, 76), (62, 82), (54, 87.5), (50, 85), (41, 79), (49, 73), (57, 67), (61, 60)]); f.put(R, 'navy', vol=9, tilt=0)
    for P in ([(64, 60), (60, 66), (53, 72)], [(74, 62), (70, 68)], [(66, 74), (60, 79)]): f.line(P, '1b3556', on=R)
    for P in ([(45, 66), (38, 70), (32, 74)], [(52, 58), (50, 63)]): f.line(P, '1b3556', on=L)
    f.line([(29, 71), (24, 75)], 'f6a04b', on=L); f.line([(30, 72), (25, 76)], 'f6a04b', on=L); f.line([(47, 75), (43, 79)], 'f6a04b', on=R); f.line([(48, 76), (44, 80)], 'f6a04b', on=R)
    # jacket
    T = f.put(f.poly([(54, 29), (58, 21), (68, 19), (82, 19), (90, 25), (90, 37), (85, 45), (82.5, 51), (81, 57), (79, 60), (72, 56), (62, 55), (51, 52), (53, 46), (52, 41), (54, 36)]), 'red', vol=11)
    f.shade(T & f.poly([(82, 36), (92, 34), (88, 46), (83, 52), (80, 61), (76, 57), (79, 46)]))
    yl = f.poly([(50, 18), (69, 17), (69, 34), (63, 33), (55, 32), (50, 30)], 0) & T; yr = f.poly([(76, 17), (94, 17), (94, 36), (84, 38), (74, 35)], 0) & T
    f.put(yl, 'cream', ink=0, vol=7, tilt=.2); f.put(yr, 'cream', ink=0, vol=7, tilt=-.15)
    f.line([(72, 24), (71, 36), (69, 54)], '7a1f1f', on=T); f.line([(73, 24), (72, 36), (70, 54)], 'ff8a5c', on=T)
    for P in ([(56, 34), (58, 40)], [(60, 47), (66, 50)], [(62, 43), (67, 45)], [(84, 40), (79, 44)], [(54, 50), (62, 52)]): f.line(P, 'b8322a', on=T)
    f.line([(56, 47), (61, 48)], '7a1f1f', on=T); f.line([(76, 48), (80, 47)], '7a1f1f', on=T)
    # arms
    Al = f.poly([(35, 33), (38, 28), (44, 24), (52, 20.5), (59, 19.5), (62, 25), (58, 30), (54, 33.5), (46, 37.5), (40, 41), (35, 39)]); f.put(Al, 'red', vol=6); f.put(Al & f.poly([(38, 24), (60, 14), (66, 26), (58, 29), (50, 29.5), (43, 32), (40, 29)], 0), 'cream', ink=0, vol=5, tilt=.2)
    for P in ([(46, 25), (47, 29)], [(51, 22), (53, 27)], [(56, 21), (57, 26)]): f.line(P, 'a9b4c6', on=Al)
    Ar = f.poly([(83, 21), (88, 22), (94, 28.5), (98, 35), (99.5, 42), (101, 49), (95, 53), (91, 49), (88, 43), (85, 37), (82, 29)]); f.put(Ar, 'red', vol=6, tilt=-.05); f.put(Ar & f.poly([(80, 16), (95, 20), (104, 41), (97, 43), (93, 42), (89, 37), (84, 36)], 0), 'cream', ink=0, vol=5, tilt=.02)
    for P in ([(92, 31), (89, 33)], [(96, 38), (92, 39)], [(95, 46), (92, 47)]): f.line(P, 'a9b4c6' if P[0][1] < 42 else 'b8322a', on=Ar)
    # gloves
    f.put(f.poly([(29.5, 40), (31, 35.5), (35, 33), (40, 35), (40.5, 39), (38, 43.5), (33, 45), (30, 43.5)]), 'dark', vol=5, tilt=.15); f.line([(36, 34), (40, 40)], 'f6a04b'); f.line([(32, 38), (35, 37)], '5c6d8e'); f.line([(32, 41), (35, 40)], '0b1326')
    f.put(f.poly([(94, 53), (96, 50), (101, 49), (103, 54), (103, 59), (99, 62), (95, 59)]), 'dark', vol=5, tilt=.15); f.line([(94, 53), (100, 50)], 'f6a04b'); f.line([(97, 55), (98, 58)], '5c6d8e'); f.line([(100, 55), (101, 58)], '0b1326')
    # head: collar, face, goggles, helmet
    f.put(f.poly([(65, 14), (70, 11), (81, 11), (86, 14), (85, 20), (79, 25), (73, 25.5), (67, 21.5)]), 'red', vol=5); f.put(f.oval(75.5, 14, 7.2, 7.5), 'dark', ink=0, vol=0, tilt=-1)
    f.put(f.oval(75.5, 11.5, 6.8, 8.2), 'skin', ink=0, vol=6, tilt=.1)
    H = helmet(f, 75.5, 5.5, 10, 'dark'); f.shade(H & f.poly([(80, -6), (90, -6), (90, 14), (82, 14)])); f.put(f.oval(75.5, 5.5, 10, 9.8) & f.poly([(73, -8), (78, -8), (78, 9), (73, 9)], 0), 'red', ink=0, vol=5, tilt=.1)
    f.text(65, 5, """
_iiiiiiiiiiiiiiiiiii_
iwwwwwwwwwwwwwwwwwwwi
iwggfoooooooooooorrwi
iwgffooooooooooorrrwi
iwffooooooooooorrrdwi
iwfooooooorooorrrddwi
iwoooooorriirrrrdddwi
_iwoooorriwwirrrddwi_
__iwwwwwissssiwwwwi__
___iiiiisssssSiiii___
____isssssssssSSi____
_____isssmmmmsSi_____
_____isssssssSSi_____
______issssSSSi______
_______iiSSSii_______
""", dict(i=INK, w='ffffff', g='fff0a8', f='ffd08a', o='f6a04b', r='ee6a35', d='b8322a', s='f3bd96', S='d98e68', m='9c5438'))
    return f

def ski2():
    f = Fig(150, 105)
    pole(f, (98, 27), (72, 9), None); f.put(f.oval(70.5, 7.5, 3.4, 3), 'dark', vol=2)
    # the far ski and its boot, then the near one
    a = f.poly([(1, 88.5), (20, 89), (36, 89.5), (49, 88.5), (53.5, 91), (54, 96), (50, 98.5), (42, 97), (30, 95.5), (5, 95.5)]); f.put(a, 'white', vol=2, tilt=.05); f.put(a & f.poly([(33, 80), (60, 80), (60, 104), (36, 104)], 0), 'maroon', ink=0, vol=3, tilt=.15)
    b = f.poly([(52, 94), (70, 94.5), (92, 96), (106, 97.5), (116, 96.5), (123, 94.5), (128.5, 98), (127, 102.5), (120, 104), (98, 101.5), (54, 99)]); f.put(b, 'maroon', vol=2.5, tilt=.1); f.put(b & f.poly([(50, 88), (92, 88), (95, 106), (50, 106)], 0), 'dark', ink=0, vol=2, tilt=.3); f.line([(121, 98), (123, 101)], 'ffffff', 2, on=b)
    B1 = f.poly([(18, 88), (26, 84), (31, 78), (37, 73.5), (43, 73), (50, 83), (46, 88), (38, 90)]); f.put(B1, 'gold', vol=5); f.line([(27, 84), (34, 88)], '1b2438', on=B1); f.line([(33, 78), (43, 87)], '1b2438', on=B1); f.line([(20, 87), (30, 87)], 'fff0a8', on=B1)
    B2 = f.poly([(66, 92), (72, 86), (79, 80), (90, 71), (101, 79), (97, 82.5), (92, 86), (91, 95), (84, 95.5), (80, 92), (72, 94)]); f.put(B2, 'gold', vol=6)
    for P in ([(74, 86), (81, 92)], [(80, 80), (90, 89)], [(86, 75), (95, 83)]): f.line(P, '1b2438', on=B2)
    # trousers: the stretched leg behind, the bent one in front
    L = f.poly([(39.5, 65), (43, 63), (47, 65.5), (58, 60), (68, 53), (80, 48), (92, 45), (100, 52), (92, 66), (80, 71), (68, 79), (53, 88), (46, 77)]); f.put(L, 'navy', vol=9)
    for P in ([(60, 62), (52, 70)], [(74, 55), (66, 63)], [(82, 60), (76, 68)], [(54, 78), (50, 82)]): f.line(P, '1b3556', on=L)
    for P in ([(44, 67), (52, 81)], [(45, 67), (53, 81)]): f.line(P, 'e04a30', on=L)
    f.put(f.poly([(76, 38), (79, 31), (88, 28), (96, 32), (110, 38), (122, 40), (132, 45), (130, 54), (125, 61), (118, 72), (110, 79), (102, 81), (92, 70), (91, 64), (94, 57), (84, 50), (78, 49)]), 'navy', vol=11, tilt=.06); K = f.poly([(92, 57), (112, 47), (128, 48), (124, 61), (117, 72), (109, 79), (102, 80), (92, 69)])
    f.put(f.poly([(98, 66), (102, 65), (105, 69), (106, 74), (101, 76), (98, 72)]), 'orange', vol=3); f.line([(93, 71), (103, 79)], 'e04a30', 2, on=K)
    for P in ([(110, 56), (108, 66)], [(118, 58), (113, 70)], [(88, 36), (84, 44)], [(93, 40), (91, 48)]): f.line(P, '1b3556', on=f.on)
    # the back arm, far sleeve and body
    f.put(f.poly([(69, 38), (71, 33), (77, 29), (82, 22), (90, 18), (96, 15), (106, 17), (100, 27), (92, 30), (85, 30), (79, 34), (77, 40), (75, 47), (69, 44)]), 'white', vol=7)
    for P in ([(84, 24), (80, 31)], [(91, 19), (87, 28)]): f.line(P, 'a9c6e6', on=f.on)
    f.put(f.poly([(136, 31), (143, 27), (148, 33), (149, 42), (146, 52), (139, 52), (131, 48)]), 'white', vol=6, tilt=-.15)
    T = f.put(f.poly([(110, 13), (120, 9.5), (131, 10), (141, 27), (143, 34), (134, 45), (128, 44), (119, 40), (112, 37), (106, 26)]), 'white', vol=8)
    bib = T & f.poly([(118, 8), (126, 8), (124, 30), (132, 37), (142, 32), (146, 34), (132, 47), (110, 38)], 0); f.put(bib, 'red', ink=0, vol=8, tilt=.05); f.line([(120, 10), (120, 28), (112, 36)], 'ffffff', on=T); f.text(119, 33, """
wwww_wwww
w______w_
www___w__
___w__w__
www___w__
""", dict(w='ffffff'))
    A = f.poly([(95, 28), (100, 21), (107, 15), (116, 11.5), (120, 14), (120, 27), (114, 35), (111, 46), (103, 46.5), (96, 45), (94, 37)]); f.put(A, 'white', vol=8, tilt=.05); f.put(A & f.poly([(90, 38), (116, 40), (114, 50), (90, 50)], 0), 'red', ink=0, vol=7, tilt=.05)
    for P in ([(104, 22), (100, 30)], [(112, 18), (107, 27)], [(114, 27), (107, 34)], [(99, 34), (98, 38)]): f.line(P, 'a9c6e6', on=A)
    # hands in front of the face, tucked
    f.put(f.poly([(120, 53), (124, 49), (132, 47), (139, 51), (145, 53), (145, 58), (141, 62), (131, 64), (123, 61)]), 'dark', vol=6, tilt=.2); f.put(f.poly([(126, 66), (131, 62.5), (140, 62), (145, 66), (145, 72), (142, 78), (133, 77), (127, 73)]), 'dark', vol=6, tilt=.2)
    f.line([(124, 50), (124, 60)], 'f6a04b', 2); f.line([(132, 53), (140, 55)], '0b1326'); f.line([(133, 68), (133, 73)], '0b1326'); f.line([(138, 67), (138, 74)], '0b1326')
    # head
    f.put(f.poly([(122, 17), (130, 13), (143, 22), (144, 31), (137, 36), (128, 35), (122, 28)]), 'dark', vol=6); f.put(f.oval(136.5, 21.5, 8, 9), 'skin', ink=0, vol=7)
    H = f.put(f.oval(137.5, 10.5, 12, 11.8), 'maroon', vol=13, cuts=(-.5, -.05, .66)); s_ = H & f.poly([(136, -4), (141, -4), (145, 8), (147, 19), (141, 19), (140, 8)]); f.put(s_, 'white', ink=0, vol=0)
    f.text(125, 15, """
_iiiiiiiiiiiiiiiiiiiiii_
iwwwwwwwwwwwwwwwwwwwwwwi
iwggfffooooooooooooorrwi
iwgfffoooooooooooorrrrwi
iwfffooooooooooorrrrrdwi
iwffooooooooooorrrrrddwi
_iwoooooooorooorrrrdddwi
_iwooooooorriirrrrddddwi
__iwoooorrriwwirrrdddwi_
___iwwwwwwissssiwwwwwi__
____iiiiiisssssSiiiii___
______issssssssSSi______
_______issmmmmmSi_______
_______isssssssSi_______
________iisssSii________
""", dict(i=INK, w='ffffff', g='fff0a8', f='ffd08a', o='f6a04b', r='ee6a35', d='b8322a', s='f3bd96', S='d98e68', m='9c5438'))
    return f

def board1():
    f = Fig(113, 125)
    b = f.poly([(16, 60.5), (18.5, 58.5), (23, 61), (30, 69), (40, 80), (48, 90), (59, 102), (69, 113), (79, 123.5), (77, 124.5), (68, 121), (60, 117), (55, 109), (44, 95), (33, 81), (24, 71)]); f.put(b, 'teal', vol=3, tilt=.18)
    up = f.poly([(20, 60), (30, 68), (48, 89), (60, 102), (80, 124), (74, 121), (62, 109), (48, 93), (30, 72)], 0); f.put(b & up, 'orange', ink=0, vol=2, tilt=.25)
    for P in ([(31, 77), (36, 83)], [(60, 109), (66, 116)]): f.line(P, 'ffffff', 2, on=b)
    # boots
    f.put(f.poly([(27, 70), (30, 66), (36, 67), (40, 66.5), (46, 70), (46, 75), (41, 78), (31, 76)]), 'grey', vol=4); f.line([(31, 68), (34, 76)], '1b2438', 1); f.line([(37, 68), (41, 77)], 'ee6a35', 2)
    f.put(f.poly([(45, 94), (48, 90.5), (55, 89), (58, 86), (68, 87), (66, 93), (62, 99), (56, 102), (50, 101)]), 'grey', vol=5); f.line([(50, 92), (54, 101)], '1b2438'); f.line([(56, 90), (62, 98)], 'ee6a35', 2)
    # trousers
    L = f.poly([(54, 38), (62, 38), (70, 46), (66, 56), (56, 57), (52, 63), (49, 68), (45, 73), (37.5, 69), (38.5, 63), (41, 57), (42.5, 49), (48, 44)]); f.put(L, 'navy', vol=8)
    R = f.poly([(64, 44), (74, 43), (83, 47), (85, 51), (83, 57), (79, 60), (74, 64), (72, 72), (70, 80), (68, 88), (61, 91), (56, 87), (57.5, 77), (59, 66), (61, 57)]); f.put(R, 'navy', vol=8, tilt=.03)
    for P in ([(50, 50), (47, 58)], [(58, 47), (53, 55)], [(44, 62), (43, 68)]): f.line(P, '1b3556', on=L)
    for P in ([(68, 54), (66, 62)], [(76, 52), (72, 60)], [(64, 74), (62, 82)]): f.line(P, '1b3556', on=R)
    f.line([(41, 58), (39, 66)], 'f6a04b', 2, on=L); f.line([(59, 68), (57, 80)], 'f6a04b', 2, on=R)
    # far arm, jacket, near arm
    Al = f.poly([(24, 19), (34, 17), (42, 15.5), (52, 13), (60, 12), (62, 22), (54, 28.5), (45, 27), (34, 28), (24.5, 29), (22.5, 24)]); f.put(Al, 'orange', vol=6); f.put(Al & f.poly([(41, 8), (66, 6), (66, 18), (50, 18), (43, 20)], 0), 'cream', ink=0, vol=5, tilt=.15)
    for P in ([(31, 20), (32, 26)], [(38, 19), (40, 25)], [(46, 21), (48, 26)]): f.line(P, 'd9701f', on=Al)
    T = f.put(f.poly([(54, 17), (60, 11), (72, 14), (80, 12), (87, 19), (88, 30), (87, 38), (89, 44), (86, 50), (81, 46.5), (70, 45), (61, 41), (56, 37), (52.5, 28)]), 'cream', vol=11)
    f.put(T & f.poly([(50, 32), (92, 37), (92, 52), (50, 46)], 0), 'orange', ink=0, vol=10); f.line([(52, 32), (90, 37)], '9a4a18', on=T); f.line([(69, 27), (70, 45)], '7c8499', on=T); f.line([(70, 27), (71, 45)], 'ffffff', on=T)
    for P in ([(60, 27), (62, 31)], [(82, 28), (77, 31)], [(66, 38), (60, 37)], [(84, 42), (78, 43)]): f.line(P, 'a9b4c6' if P[0][1] < 34 else 'd9701f', on=T)
    Ar = f.poly([(79, 12), (86, 14), (93, 20), (98, 29), (100, 36), (104, 43), (99, 48), (94, 43), (90, 37), (85, 31), (80, 22)]); f.put(Ar, 'orange', vol=6, tilt=-.03); f.put(Ar & f.poly([(76, 6), (90, 10), (102, 33), (96, 34), (91, 25), (80, 22)], 0), 'cream', ink=0, vol=5, tilt=.05)
    for P in ([(97, 36), (93, 38)], [(100, 41), (96, 42)]): f.line(P, 'd9701f', on=Ar)
    # gloves with fingers
    f.put(f.poly([(1, 21), (6, 20), (11, 22), (15, 21), (22, 20.5), (24, 25), (23, 30), (17, 31), (12, 31), (7, 34), (6, 31.5), (1.5, 30), (4, 27), (0.5, 25), (4, 23.5)]), 'dark', vol=4, tilt=.15); f.line([(19, 21), (20, 30)], 'ee6a35', 2); f.line([(5, 25), (12, 25)], '0b1326'); f.line([(6, 29), (12, 28)], '0b1326')
    f.put(f.poly([(98, 48), (101, 44), (107, 44), (109, 49), (113, 55), (112, 60), (108, 63), (104, 60), (102, 54)]), 'dark', vol=4, tilt=.15); f.line([(100, 49), (107, 46)], 'ee6a35', 2); f.line([(106, 54), (108, 60)], '0b1326')
    # head
    f.put(f.poly([(58, 14), (62, 9), (76, 9), (79, 14), (77, 23), (69, 27), (61, 22)]), 'red', vol=5); f.put(f.oval(68.5, 13, 7.4, 8.4), 'skin', ink=0, vol=6, tilt=.1)
    H = f.put(f.oval(68.5, 5, 10.6, 10.6), 'ice', vol=11, cuts=(-.5, -.05, .66)); f.line([(63, -4), (60, 4)], 'ffffff', on=H)
    f.text(58, 6, """
_iiiiiiiiiiiiiiiiiii_
iwwwwwwwwwwwwwwwwwwwi
iwgggfoooooooooorrrwi
iwggfooooooooooorrrwi
iwgfoooooooooorrrrdwi
iwffooooooroorrrrddwi
_iwoooooorriirrrddwi_
__iwwwwwwissssiwwwi__
___iiiiiisssssSiii___
_____isssssssssSi____
_____ississsSisSi____
______isswwwwsSi_____
______issssssSSi_____
_______iissSSii______
""", dict(i=INK, w='ffffff', g='fff0a8', f='ffd08a', o='f6a04b', r='ee6a35', d='b8322a', s='f3bd96', S='d98e68', m='9c5438'))
    return f

def board2():
    f = Fig(87, 140)
    # the raised arm behind the body
    A = f.poly([(28.5, 15), (32, 11), (36, 11), (41, 18), (45, 23), (51, 32), (56, 40), (62, 46), (56, 56), (44, 54), (39, 46), (36, 36), (32, 26)]); f.put(A, 'teal', vol=7); f.put(A & f.poly([(26, 8), (38, 8), (46, 22), (40, 25), (37, 34), (32, 34)], 0), 'cream', ink=0, vol=5, tilt=.1)
    f.line([(35, 33), (40, 26), (46, 23)], 'ee6a35', 2, on=A)
    for P in ([(44, 32), (42, 38)], [(50, 38), (46, 46)], [(42, 42), (43, 48)]): f.line(P, '2f8a84', on=A)
    f.put(f.poly([(25.5, 1), (28, 0), (30, 3), (34, 5), (36, 10), (34, 13), (29, 15.5), (27, 10), (25, 6)]), 'dark', vol=4, tilt=.15); f.line([(29, 13), (35, 10)], 'f6a04b', 2)
    # board on its edge under the snow it throws up
    b = f.poly([(-4, 119), (0, 117), (12, 122), (30, 127), (46, 128), (56, 125.5), (58, 128), (52, 133), (38, 135), (20, 133), (4, 127)]); f.put(b, 'red', vol=3, tilt=.15); f.line([(4, 123), (24, 130), (44, 131)], 'ffd08a', on=b); f.line([(4, 122), (24, 129), (44, 130)], 'ffffff', on=b)
    f.put(f.poly([(8, 119), (12, 111), (22, 110), (26, 120), (24, 127), (14, 125)]), 'grey', vol=5); f.line([(11, 115), (24, 118)], '1b2438', 2)
    f.put(f.poly([(28, 121), (32, 113), (44, 112), (47, 120), (44, 127), (32, 128)]), 'grey', vol=5); f.line([(30, 117), (46, 119)], '1b2438', 2)
    # trousers from behind, knees deep
    L = f.poly([(28, 57), (36, 60), (38, 72), (33, 86), (30, 100), (26, 115), (12, 115), (16, 104), (14, 92), (11, 78), (13, 67), (19, 59)]); f.put(L, 'navy', vol=9, tilt=.04)
    R = f.poly([(30, 60), (44, 66), (54, 80), (51, 88), (44, 93), (45, 101), (47, 112), (45, 120), (31, 119), (29, 104), (27, 88), (26, 72)]); f.put(R, 'navy', vol=10, tilt=-.02)
    for P in ([(20, 70), (17, 80)], [(26, 88), (22, 98)], [(18, 102), (22, 108)]): f.line(P, '1b3556', on=L)
    for P in ([(36, 74), (33, 84)], [(44, 78), (38, 88)], [(40, 98), (36, 106)]): f.line(P, '1b3556', on=R)
    f.line([(13, 74), (16, 94)], 'f6a04b', 2, on=L)
    # jacket
    T = f.put(f.poly([(27, 56), (33, 51), (42, 48), (52, 41), (62, 45), (72, 55), (78, 68), (77, 79), (66, 83), (56, 82), (49, 85), (40, 74), (30, 71), (28, 64)]), 'teal', vol=12)
    f.put(T & f.poly([(24, 50), (37, 50), (41, 64), (42, 74), (26, 74)], 0), 'cream', ink=0, vol=8, tilt=.05); f.line([(37, 51), (41, 64), (42, 75)], 'ee6a35', 2, on=T)
    for P in ([(48, 56), (44, 64)], [(56, 60), (50, 70)], [(62, 72), (56, 78)], [(46, 72), (50, 78)]): f.line(P, '2f8a84', on=T)
    f.shade(T & f.poly([(56, 74), (80, 66), (80, 86), (54, 86)]))
    # the arm that reaches for the snow
    B = f.poly([(62, 68), (72, 64), (77, 72), (75.5, 84), (76, 94), (77, 104), (76, 114), (75, 122), (66, 123), (65, 112), (63, 100), (62, 88)]); f.put(B, 'teal', vol=7); f.put(B & f.poly([(58, 102), (72, 107), (80, 108), (80, 126), (58, 126)], 0), 'cream', ink=0, vol=5, tilt=.02); f.line([(62, 100), (70, 105), (78, 106)], 'ee6a35', 2, on=B)
    for P in ([(70, 74), (68, 82)], [(72, 88), (67, 92)], [(72, 114), (68, 117)]): f.line(P, '2f8a84' if P[0][1] < 100 else 'a9b4c6', on=B)
    f.put(f.poly([(67, 122), (75, 121.5), (78, 127), (84, 131), (87, 136), (85, 139.5), (79, 137), (72, 132), (68, 128)]), 'dark', vol=4, tilt=.15); f.line([(68, 123), (75, 123)], 'f6a04b', 2); f.line([(76, 130), (82, 135)], '0b1326')
    # head
    f.put(f.poly([(60, 56), (66, 52), (78, 64), (80, 70), (72, 74), (62, 68)]), 'dark', vol=5); f.put(f.oval(73.5, 62.5, 8, 8.4), 'skin', ink=0, vol=7)
    H = f.put(f.oval(76, 51.5, 12, 11.6), 'orange', vol=13, cuts=(-.5, -.05, .66)); f.line([(69, 43), (66, 50)], 'ffffff', on=H)
    f.text(63, 55, """
_iiiiiiiiiiiiiiiiiiiii_
iwwwwwwwwwwwwwwwwwwwwwi
iwggcccbbbbbbbbbbbbaawi
iwgccccbbbbbbbbbbbaaawi
iwcccbbbbbbbbbbbbaaaawi
iwccbbbbbbbabbbbaaaaawi
_iwbbbbbbbaiiaaaaaaawi_
_iwbbbbbbaisssiaaaawi__
__iwwwwwwissssSiwwwi___
___iiiiiisssssSSiii____
_____isssssssssSSi_____
______isssmmmmsSi______
______issssssssSi______
_______iisssSSii_______
""", dict(i=INK, w='ffffff', g='ffffff', c='b8ecd8', b='5cc0ae', a='2f8a84', s='f3bd96', S='d98e68', m='9c5438'))
    return f

ALL = dict(ski1=ski1, ski2=ski2, board1=board1, board2=board2)
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); W = Image.new('RGB', (1900, 1500), (127, 180, 220)); x = 0; k = int(sys.argv[2]) if len(sys.argv) > 2 else 8
    for n in (sys.argv[3].split(',') if len(sys.argv) > 3 else ALL):
        f = ALL[n](); i = f.image(); i.save(out / f'{n}.png'); print(n, i.size, 'at', f.box, len(i.getcolors(9999)), 'colours'); j = i.resize((i.width * k, i.height * k), Image.NEAREST); W.paste(j, (x, 0), j); x += j.width + 10
    W.crop((0, 0, min(1900, x), 1500)).save(out / 'sheet.png')
