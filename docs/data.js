'use strict';
// Runs, lifts and places: OpenStreetMap contributors, ODbL, 25 Dec 2026.
// Heights: Land Tirol 5 m terrain model, data.tirol.gv.at.
// Runs: colour|number|~ if two-way|points. b blue, r red, k black, s ski route, u not graded.
// Lifts: L|ref|name|type|seats|minutes|~ if also ridden down|points.
// Points are x,y in 1/50000 degree from 10.875 E, 46.905 N, then metres above sea: runs give the first point, then steps; lifts give both ends in full.
const ROWS = `L|C34|Hainbachkar|chair_lift|4|4.3||5020,3502,2277 4332,3173,2571
L|C35|Silberbrünnl|chair_lift|8|6||5020,3509,2277 4105,3072,2665
L|C36|Giggijoch|chair_lift|8|4.7||5006,3554,2285 4281,3318,2592
L|C37|Roßkirplbahn|chair_lift|4|6||5013,3606,2281 3961,3578,2739
L|C31|Langeggbahn|chair_lift|6|7.5|~|5588,3040,1907 4177,3036,2657
L|E66|Tiefenbachbahn|gondola|8|5.7|~|3489,898,2790 2177,779,3244
L|E65|Seiterkar|chair_lift|6|3||3513,921,2791 3172,1245,3046
L|E61|Schwarze Schneid I|gondola|8|2.7|~|2829,1802,2670 2479,1472,2986
L|E63|Karleskogl|t-bar||||2553,1400,2971 2541,970,3245
b|13||4099,3070,2664 1,17,-2 -3,8,-5 1,19,-13 9,8,-12 51,16,-18 71,30,-30 51,29,-21 80,64,-40 150,67,-55 104,46,-22 79,34,-24 134,58,-75 87,38,-49 35,21,-13 57,-2,-7 16,-2,-1 4,-9,0 -6,-3,0
b|15||4281,3318,2592 -5,-1,0 -5,2,-1 -14,13,-5 -3,9,-3 3,29,-12 7,23,-12 13,15,-5 82,35,-28 63,29,-9 75,35,-41 27,16,-11 49,20,-11 29,4,-13 35,5,-17 102,8,-45 38,-1,-19 58,-7,-15 114,-27,-60
L|C30|Giggijochbahn|gondola|10|8.9|~|6684,3375,1346 5049,3513,2275
b|32||2725,1043,3243 7,-1,0 2,6,0 -2,11,-3 -5,2,-1 -24,-5,-1 -107,-55,-19
b|38||2566,912,3214 -5,-6,-5 -62,1,-7 -12,-72,-54 8,-39,-25 12,-43,-14
b|33||2596,1001,3219 -14,10,-9 -7,16,-11 -3,59,-43 40,111,-70 8,13,-9 18,29,-16 18,18,-9 20,13,-7 41,17,-9 260,54,-55 59,18,-24 90,32,-10 34,26,-13 21,23,-15 32,78,-64 24,57,-48 18,27,-20 31,34,-24 3,28,-22 0,14,-1 -16,1,-3 -26,-2,-23 -27,-2,-11 -23,3,-5 -32,21,-18 -57,47,-17 -16,9,-5 -41,8,-2 -32,1,-1 -27,-5,3
b|33||3148,1250,3046 7,0,0 11,8,-5 17,32,-26 -8,52,-38 1,52,-34 5,46,-24
L|E64|Seiterjöchl|t-bar||||3402,1903,2644 3148,1250,3046
b|38||2177,779,3244 1,10,0 4,6,-1 15,6,-5 24,4,-15 30,0,-15 39,-5,-17 117,-25,-52 81,-18,-25 19,-4,-5 74,-18,-20 121,-10,-43 118,22,-49 165,34,-70 114,23,-36 197,32,-30 34,6,-7 118,18,-32 62,4,-28
r|36||3172,1245,3046 -4,5,-2 7,2,-2 9,1,1 5,-3,1 9,-13,-2 -2,-7,-7 -9,-11,-10 13,-29,-29 26,-34,-18 40,-30,-12 68,-55,-31 52,-27,-21 26,-17,-17 18,-18,-24 22,-36,-43 19,-19,-23 50,-21,-15 0,-3,-1 -8,-9,0
b|38||2541,992,3223 19,5,-3 36,4,-1 5,-2,1 0,-4,1
L|D53|Gletscherexpress|gondola|8|4.5|~|3270,2511,2751 2887,1827,2668
L|D52|Schwarzkogl|chair_lift|4|3.7||3743,2641,2570 3233,2933,2961
k|25||3233,2933,2961 -3,5,-2 2,8,-4 6,3,-2 116,-20,-75 43,-14,-35 47,-34,-45 41,-46,-57 15,-37,-19 106,-55,-42 21,-16,-20 26,-41,-43 37,-34,-38 52,-21,-9 24,-17,-7
L|D51|Einzeiger|chair_lift|8|3.7||3928,2631,2499 3234,2542,2762
L|D50|Seekogl|chair_lift|4|5.7||3964,2660,2500 4154,3031,2661
k|14||3961,3578,2739 -6,1,-1 -1,3,0 7,9,-4 10,4,-4 53,4,-30 129,22,-97 62,9,-32 69,5,-27 178,-8,-62 113,10,-26 59,-1,-17 91,-32,-54 38,-1,-17 89,5,-26 43,4,-25 59,9,-19 23,-2,-10 14,-1,-4 29,-5,-2 1,-5,0 -8,-2,-1
L|C38|Rotkogl II|gondola|10||~|5384,3565,2082 5002,3636,2284
b|23||4105,3072,2665 -6,-2,-1 -12,-4,-1 -18,-11,-9 -8,-14,-11 6,-32,-19 9,-17,-12 1,-28,-13 -7,-38,-22 -14,-40,-6 -4,-33,-11 6,-27,-5 -7,-33,-15 -21,-28,-11 -39,-35,-9 -13,-27,-7 -32,-49,-12 -6,-18,-1 -12,-5,-1
L|A17|Stabele|chair_lift|6|4.5||5374,3006,1956 5115,2592,2393
b|15||4257,3370,2571 32,4,-13 49,-3,-18 34,4,-12 48,-2,-16 27,5,-10 35,15,-19 55,14,-20 51,32,-25 26,22,-9 27,12,-5 70,22,-33 61,14,-35 88,9,-28 41,2,-26 48,5,-17 27,10,-4 31,10,-3 3,5,2 -4,4,5
L|A16|Gratl|chair_lift|6|4||5574,2556,2126 4883,2440,2531
r|5||4934,2469,2527 3,4,0 -7,2,-1 2,5,-1 26,8,-15 18,14,-14 27,33,-16 18,14,-16 20,11,-16 80,16,-55 40,-26,-14 35,-16,-17
r|5||5374,2591,2249 12,61,-34 1,28,-16 29,48,-27 19,43,-26 20,70,-47 17,43,-31 9,7,-9 15,1,-6 16,-5,-4 35,-31,-9 8,1,-2 3,8,-5
L|A10|Gaislachkoglbahn I|gondola|8|6.7|~|6721,2750,1360 5649,2298,2170
L|A14|Wasserkar|chair_lift|6|5.5||6101,2474,1850 5443,2048,2425
L|A13|Heidebahn|chair_lift|4|5.3||6395,1726,1948 5457,1995,2418
L|A12|Gaislachalm|t-bar||||6397,1558,1954 6054,1643,2123
L|A11|Gaislachkoglbahn II|gondola|30|5.5|~|5644,2311,2170 4610,1873,3039
b|38||2601,995,3221 -35,-83,-7
L|E67|Mutkogl|t-bar||9.4||2795,672,3016 2217,600,3215
L|E69|Mini Tiefenbach|platter||||3646,794,2783 3443,708,2849
b|32||2541,992,3223 19,38,-25 12,56,-42 2,67,-37 4,65,-46 33,62,-30 22,38,-7 7,29,-10 -8,31,-16 -8,11,-5 -44,25,-14 -18,-4,-10 -7,-5,-7 -2,-5,-3
b|2||5441,2000,2422 -3,-12,-1 4,-4,-1 78,-13,-31 39,-12,-17 37,-37,-28 22,-66,-15 23,-26,-16 4,-10,-5 -4,-14,-6 0,-27,-14 4,-8,-7 14,-15,-13 36,-6,-15 88,6,-35 60,6,-11 20,10,-9 40,19,-18 22,-3,-9 41,-32,-34 38,-31,-18 33,-11,-9 70,-6,-10 49,-11,-25 93,-21,-47 92,-26,-40 10,1,-5 9,7,-4 5,31,-9 -10,21,-10 6,17,-6 12,13,-8 39,-10,2 -6,-6,0 -11,2,0
r|4||4883,2440,2531 17,-4,8 27,1,-15 6,3,-2 -4,26,5 5,3,0 6,-16,-7 32,-29,-27
r|4||4686,2262,2616 95,36,-39 38,34,-12 21,24,-12 26,14,-14 22,38,-7 9,6,-2 17,4,-5 58,6,-32 65,2,-42 58,2,-25 38,4,-13 121,12,-73 78,8,-38 36,6,-23 83,27,-68 110,35,-71
s|Gaislachalm||5843,1762,2207 13,-25,-11 0,-30,-14 4,-10,-8 18,-11,-14 43,-21,-23 21,-40,-20 5,-48,-18 -5,-17,-10 3,-9,-4 14,-8,-2 10,-2,-2 31,-8,-3 -51,-18,-17 0,-5,-1 56,-8,-13 152,5,-31 36,-2,-10 19,1,-3 26,6,-7 4,-2,0 0,-3,-1 -61,-30,-18 1,-3,-2 12,-1,-2 29,6,-1 60,24,-3 7,4,-1 14,23,-6 22,12,-3 43,12,-8 24,-6,-2 4,10,5
b|2||6073,1638,2123 8,35,-12 6,14,-4 20,21,-7
k|3||5449,2192,2326 36,19,-26 19,15,-16 4,9,-3 3,47,-30 3,4,-4 20,5,-13 75,-3,-50 14,-13,-4 14,1,-8
k|7||5494,3012,1929 50,31,-26 81,28,-50 28,7,-18 81,5,-53 74,11,-38 93,12,-49 75,-1,-38 80,4,-47 30,-3,-10
b|13||4332,3173,2571 -8,6,-2 -2,16,-11 4,27,-15 34,39,-20
r|11||5402,3004,1949 5,-3,-1
b|30||5377,2995,1954 1,5,1
r|11||5381,3016,1956 -5,-2,0 -2,-8,0
r|21a||6558,3337,1414 25,-9,-8 26,-25,-12 20,-67,-24 1,-43,-15 21,-7,-2
b|39||2507,753,3109 62,-44,-21 13,-16,-5 42,-48,-16 24,-30,-20 39,-26,-23 28,-19,-10 26,-4,-10 30,-2,-12 58,3,-23 43,9,-17 39,20,-14 33,11,-4 76,15,-7 99,23,-20 204,72,-34 60,3,-8 23,4,-4 75,36,-27 65,42,-21 1,3,-1 -2,9,-3 -35,50,-15 -3,21,-5 7,7,0 -12,5,1 -13,1,0
L|E62|Schwarze Schneid II|gondola|8|2.7|~|2479,1472,2986 2725,1043,3243
r|36||3452,973,2830 -10,-7,-7 -2,-13,-12 14,-18,-15
b|1b||4883,2440,2531 -3,-29,-1 -9,-17,2 -83,-6,-18 -8,2,0 15,16,-10 12,18,-13 10,31,-21 28,43,-28 17,22,-7 7,8,-2 51,28,-10 31,24,-3 81,22,-11 37,5,-4 12,-3,-1 40,-28,-11 48,-12,-19
b|7a||5940,3092,1681 134,-46,-24 16,-19,-6 5,-21,-5 5,-2,-1 6,1,-2 5,7,-4 15,36,-12 -3,9,-3 -38,29,-13 -9,16,-7 3,3,-1 7,1,-3 49,-9,-19 46,-14,-17 21,-11,-9 42,-29,-18 25,-14,-7 57,-57,-26 6,-18,-7
b|6||5606,3031,1908 -2,4,0 -16,5,-1
r|12||4177,3036,2657 -6,1,0 -5,4,-1 2,9,-5 7,26,-22
b|24||3218,2540,2759 16,-10,-1 33,-9,-6
b|7a||5606,3031,1908 33,-6,-4 38,-14,-4 10,-11,-3 11,-24,-8 27,-14,-3 39,-47,-10 6,-5,-3 5,0,-3 4,4,-2 -7,35,-12 6,22,-5 0,12,-7 6,3,-1 4,-2,-2 17,-21,-8 2,-14,-5 11,-15,-2 40,-31,-14 12,-3,-3 3,6,-4 -1,52,-18 16,57,-19 -1,10,-2 -46,43,-12 -36,13,-6 3,13,-4 3,14,-10 45,32,4 26,22,-9 26,6,-12 16,10,5 38,4,-5 -23,-13,-11 -28,-24,-12 -5,-22,-11 -5,-17,12 39,-14,-14
b|30||3769,2279,2283 94,54,-13 46,13,-10 86,42,-20 75,47,-8 63,27,-15 19,12,-6 74,28,-15 11,8,-2 36,44,-9 65,42,-14 52,17,-10 90,6,-11 38,10,-6 49,30,-6 91,39,-17 51,26,-9 24,21,-3 36,10,-2 22,13,0 24,18,-3
b|30||3340,2066,2432 94,17,-34 124,46,-39 18,13,-5 13,14,-6 21,47,-15 32,37,-16 22,14,-7 28,10,-10 49,7,-12 28,8,-5
L|C33|Minilift Giggijoch|platter||||5028,3492,2277 4922,3447,2309
b|Mini||4922,3447,2309 16,13,-3 48,22,-17 36,13,-12 6,0,0 0,-3,0
r|12||4337,3115,2553 56,22,-26 40,7,-4 78,17,-34 39,15,-24 140,69,-22 98,53,-33 33,21,-13 33,33,-27 31,30,-22 19,61,-30 19,27,-13 64,37,-24 19,16,-3
r|16||4537,3407,2463 27,-6,-7 39,-14,-10 11,-13,0 22,-24,4 48,-28,-10 49,-15,-11 55,-9,-19 43,-3,-18 23,-6,-12 13,-11,-3 0,-8,-3 -40,-27,-11 -4,-8,1 1,-9,0 9,-14,-3 33,-20,-9 47,-7,-18 51,-4,-28 82,5,-33
s|71||4854,3352,2370 35,1,-15 48,-5,-21 41,0,-25 66,27,-65 36,10,-32 38,4,-30 43,-12,-18 14,-13,-5 49,-25,-7 16,-20,-7 8,-17,-11 30,-24,-9
b|30||2948,1882,2625 11,10,-7 23,7,-8 44,5,-9
k|41||2734,1048,3243 7,-5,-3 24,-8,-13 14,-2,-5 18,1,-8 33,19,-28 26,15,-12 96,35,-21 28,2,-21 44,-2,-43 49,-1,-31 51,4,-40 28,12,-17 22,22,-13 24,-1,-9 68,-13,-13
r|1||4640,1878,3036 19,5,-7 20,11,-13 13,38,-38 2,19,-10
r|1||4866,2370,2539 -3,11,-6 -11,6,-5 -36,5,-12 -15,7,-7 -6,7,-5
b|1b||5115,2592,2393 5,-2,0 49,-26,-19 47,-25,-20 46,-25,-13 5,-12,-5 4,-28,-7 4,-4,-1 57,-18,-26 53,-21,-26 30,-16,-10 9,-4,-3 88,-63,-30 9,3,-3 2,5,-3 -11,28,-4 -6,28,-8 19,-19,-3 55,-57,-34 36,-38,-3
b|32||2479,1472,2986 -4,-9,0 7,-12,0 49,-28,1 22,-23,-16
b|38||2499,907,3202 -15,-1,0 -13,-5,-1 -135,-75,-19 -46,-26,9
b|24||3562,2595,2604 12,-3,-5 94,-2,-31 40,-3,-10 41,3,-1 28,4,-4 14,7,-2 22,22,-3 32,19,-8 34,23,-3 66,35,-9 46,30,-8
b|50||6214,2863,1551 15,0,-11 18,3,-9 104,29,-37
b|50||6258,2877,1524 13,14,-5 10,6,-5 101,20,-31 61,15,-22 9,2,0 -4,-4,0
r|5||5095,2428,2426 44,52,-28 9,15,-7 22,24,-15 26,15,-14
b|40||3450,711,2848 16,18,-4 15,31,-10 56,24,-18 15,3,-6 64,2,-23 20,10,-4 6,0,0 4,-5,0
r|36||3330,842,2854 14,13,-7 15,24,-15 21,18,-10 45,30,-13 29,8,-13 31,5,-2 14,-1,-1 22,-9,-2
r|36||3334,1071,2935 -10,-42,-30 -1,-15,-14 4,-8,-11 18,-15,-17 14,-8,-10 81,-30,-42
b|39||2258,605,3193 9,7,-4 185,46,-81 130,35,-25 120,32,-37 37,-10,-13 26,-14,-8 23,-17,-6 7,-12,-3
k|3||5426,2062,2422 13,22,-14 22,10,-14 17,10,-11 26,25,-30 19,26,-29 10,24,-21 11,17,-16 15,13,-20 36,17,-36 32,12,-30 45,4,-31 18,-5,-11 13,-8,-7 26,-3,-16 21,6,-15 22,19,-21 94,65,-76 32,16,-24 80,14,-47 18,11,-15 8,8,-8 14,43,-30 13,21,-15 25,13,-16 42,12,-17 8,7,-2
b|6||5556,2910,2020 -9,28,-14 -9,14,-6 -19,13,-6 -55,14,-19 -77,9,-18 -10,4,-1 46,7,-10 71,13,-17 36,8,-10 76,11,-11
b|6||5555,2891,2023 1,19,-3
r|11||4509,3139,2490 73,12,-39 69,11,-11 41,5,-26 84,-1,-36 73,-3,-21 47,1,-11 33,1,-17 81,12,-41 36,9,-15
k|14||3961,3578,2739 -6,-4,-1 7,-5,-3 87,-15,-32 17,-5,-8 34,-3,-25 26,3,-24 88,28,-73 33,4,-22 46,-5,-16 48,-17,-20 23,-3,-7 21,6,-2 22,15,-7 18,17,-14 37,33,-3
r|1||4610,1873,3039 13,-1,0 17,6,-3 12,-10,-2 9,-21,-7 23,-15,-11 14,-3,-4 -5,16,-5 6,37,-14 -3,20,-3 10,23,-9 -12,26,-13 -3,11,-5 -5,3,0 -8,0,-1 -5,-4,-1 -14,-23,-9 -13,-7,-2 -55,-12,-13 -51,-20,-17 -15,-3,-5 -26,1,-8 -16,7,-4 -9,10,-4 1,10,-3 15,42,-14 -12,76,-35 9,29,-9 11,14,-6 2,18,-6 -11,40,-10 -18,29,-20 -17,43,-22 -1,13,-6 11,17,-9 14,15,-8 18,8,-8 26,8,-12 20,0,-7 8,-8,-3 5,-11,-5 7,-39,-18 10,-6,-5 20,-3,-8 7,3,-4 87,50,-65
r|5||5374,2591,2249 43,1,-25 41,-3,-30 26,-7,-16 25,-15,-15 19,-23,-12 33,-24,-11
b|24||3267,2521,2752 -8,14,-1 -4,19,-2 -14,12,-2 -22,8,-5 -4,6,-3
b|8/10||6493,2443,1609 14,51,-15 10,25,-8 -5,66,-20 -5,13,-2 -43,69,-24 -73,56,-9 -46,51,-13 -33,79,-12 3,13,-1 10,14,-3 26,15,-8
b|32|~|2479,1472,2986 13,-2,0 13,-26,0 75,-30,5
k|3||5485,2211,2300 36,6,-16 74,9,-53 34,36,-45 8,14,-14
b|30||4815,2786,2104 22,6,-1 57,8,-7 29,7,-5 49,26,-10 71,50,-18 19,6,-6 65,6,-19 12,5,-2 6,14,-2 7,6,-3 32,16,-10 51,5,-12 14,4,-3 79,32,-32 39,9,-15 10,6,-3
b|24||3234,2542,2762 -16,-2,-3 -7,19,-7 4,21,-13 12,11,-11 24,9,-14 47,12,-15 108,16,-20 75,11,-45 69,4,-19 87,3,-27 38,-8,-11 80,-25,-12 11,1,-2 20,2,-3 59,26,-20 101,12,-39 14,-1,-1 4,7,0
r|18||4154,3031,2661 -5,6,-2 -30,5,-4 -18,1,-6 -12,-4,-6 -4,-10,-7 19,-67,-43 14,-12,-8 19,-11,-9 65,-11,-39 115,-2,-39 36,3,-19 36,8,-11 30,14,-6 42,26,-5 42,26,-18 91,39,-24 47,19,-9 83,30,-15 39,22,-14
k|31||2580,1414,2991 6,43,-38 8,18,-14 28,25,-25 95,87,-133 48,43,-50 51,47,-34 45,47,-16 5,16,-6 -1,26,-7 -11,23,0 -16,11,2 -9,2,0
b|39||2624,645,3067 164,39,-48 97,23,-46 40,-18,-12 8,-10,-4 17,-35,-14 12,-11,-4 15,-6,-4 43,-5,-8
r|19||5006,3523,2278 5,5,0 9,8,0 14,27,0 14,18,2 0,7,1 -9,15,-2 -15,16,0 -1,6,0 9,21,-3 0,17,-6 7,12,-3 8,5,-1 37,6,-8 28,8,-12 19,11,-16 9,16,-11 38,7,-22 25,1,-12 50,-7,-13 55,-12,-25 36,-12,-10 9,-10,-1 -4,-16,-7 2,-13,-4 -18,-25,-11 -5,-13,-5 5,-30,-9 13,-8,-7
r|5||5196,2534,2362 20,5,-8 82,13,-50 32,10,-16 44,29,-39
b|6/3b||5621,2293,2175 -5,5,0 -22,34,-3 -8,25,-2 -3,20,-3 7,41,-8 -7,57,-15
s|Gaislachalm||6073,1638,2123 -30,-43,-10 -33,-23,-9 -41,-31,-23
s|Gaislachalm||6249,1676,2028 12,5,-5 6,7,-2 -14,51,-13 -13,28,-13 -17,20,-7 -7,16,-9 2,6,-2 15,-15,-3 15,-10,-3 28,-11,-6 5,-8,-5 9,-5,-4 35,-12,-9 48,-8,-1
s|Gaislachalm||6156,1697,2075 45,22,-30 51,16,-34 1,4,-3
L||Innerwald I|t-bar||||6449,2928,1461 6182,2854,1567
L||Innerwald II|t-bar||||6448,2930,1461 6234,2871,1537
b|13|~|5049,3513,2275 -19,8,2 -6,7,0 -13,0,1 -5,-5,0
b|50||6351,2895,1494 52,14,-17 32,8,-12 20,11,-3 -6,0,-1
b|9||6351,2895,1494 57,2,-17 30,-4,-9 17,-8,-7 20,-21,-8 32,-21,-2 35,-15,-4
b|9||6449,2928,1461 6,0,1 -1,-11,-2 21,-53,-7
b|6||5583,2475,2144 -3,44,-11 14,28,-13 1,74,-22 -3,27,-7 -25,45,-13 6,42,-13 -9,56,-18 -6,74,-14 -3,26,-10
k|3||5772,2251,2100 20,79,-42 13,3,-6
b|3a||5457,1995,2418 -16,5,4
r|2a||5559,1959,2372 76,-22,-51 43,-19,-26 65,-59,-49 60,-50,-29 60,-37,-19
b|2||6341,1650,1988 27,-21,-10 5,-19,-7 0,-21,-7 7,-15,-5 17,-16,-5
s|Gaislachalm||6004,1725,2119 59,14,-23 26,15,-12 17,20,-12 4,13,-6 -1,58,-21 4,4,-3 23,3,-21 18,6,-18 4,13,-15 -5,15,-15 1,10,-4 58,58,-44 35,10,-24 37,-4,-27 42,-14,-37 50,0,-36 54,16,-33 51,18,-13 13,-3,-3 33,-28,-12 1,-17,-5 9,-13,-4 21,-15,-7 16,-3,-5 18,3,-8
b|2||5443,2048,2425 -3,-2,-1 22,-10,-10 32,-15,-12 20,-22,-7 45,-40,-23
b|3a||5441,2000,2422 21,36,-8 5,16,0 -6,42,-20 -2,54,-36 -10,44,-32 -6,24,-4 7,47,-10 -12,24,-8 -12,57,-22 5,46,-16 -18,22,0 2,3,0
b|30||2993,1825,2656 -34,7,-13 -15,7,-4 -5,6,-5 -2,17,-6 11,20,-3
k|31||2479,1472,2986 -5,2,0 -4,8,-1 4,5,0 44,-18,-21 22,0,-9 54,6,-16
b|35||2580,1414,2991 39,5,-6 26,8,-9 61,10,-10 89,7,-13 30,-1,-5 78,6,-10 71,2,-4 36,6,-10 85,27,-24 42,6,-5 23,-1,-3 17,3,-9 25,16,-18 11,10,-10
b|34||3175,1252,3042 7,14,-8 1,24,-19 11,21,-16 41,109,-77 40,70,-53 27,82,-64 7,49,-29 -2,37,-31
b|33||3237,1575,2807 72,46,-31 11,15,-17 1,24,-19 -6,8,-4 -26,10,4
r|36||3155,1250,3046 1,-14,-1 7,-10,-9 24,-7,-11
b|39||2258,605,3193 1,-6,1 53,-2,-24 62,3,-19 133,21,-54 117,24,-30
b|39||2702,725,3046 73,-4,-27 110,-14,-46
b|38||2885,707,2973 20,3,-12 26,16,-11 35,17,-9 45,12,-17
b|38||3011,755,2924 51,22,-18 37,27,-15
b|38|~|3448,860,2822 2,30,-22 4,45,-4
b|24|~|3267,2521,2752 4,-4,0 -1,-6,-1
b|24||3562,2595,2604 41,13,-14 37,24,-6 13,5,-3 22,1,-4 57,-11,-6 10,4,-1 1,10,0
r|18||4105,3072,2665 -16,-33,-22
b|23||4177,3036,2657 -6,-2,1 -11,-14,-2 -5,-1,-1 -16,2,-2 -28,11,-6 -11,1,-4 -15,-4,-7 -12,-10,-8 -6,-10,-4
b|13||4168,3050,2651 -33,30,-2
b|15||4257,3370,2571 19,23,-16 34,20,-12 75,23,-24 39,8,-15 65,-10,-29 45,-3,-18 54,8,-19
b|13||4788,3298,2410 15,40,-13 6,57,-10 4,26,-14 14,45,-26
b|15||5002,3636,2284 -11,-18,0 -4,-43,1 -23,-31,-2 12,-9,-2 30,-12,-3 10,3,-1 9,-6,0 3,-12,0 -8,-6,0
r|19||5345,3577,2093 3,-12,-1 16,-3,-3 20,3,-7
r|19||4895,3612,2317 5,31,6 9,8,0 66,34,-22 37,14,-7 25,4,-6 62,9,-45 41,9,-24
r|21||5603,3531,1985 95,-31,-39 47,-7,-19 33,-1,-16 10,3,-3 25,25,-19 13,4,-6 11,0,-4 26,-6,-10 25,-15,-14 5,0,-1 3,3,-1 1,13,-7 -14,24,-14 4,5,-3 8,1,-3 30,-5,-11 16,-11,-7 28,-26,-19 8,-3,-3 6,1,-4 9,29,-15 5,3,-3 8,-1,-2 56,-61,-33 9,-3,-5 10,3,-5 9,12,-8 10,27,-15 6,7,-6 9,2,-2 3,-2,-2 22,-24,-18 11,-4,-5 13,2,-4 28,22,-18 14,29,-21 3,4,-2 7,1,-3 6,-4,-1 9,-14,-8 30,-81,-38 7,-4,-2 33,4,-17
k|22a||5916,3367,1802 10,-24,-22 6,-6,-7 11,-5,-7 15,3,-7 33,26,-22 5,0,-3 18,-19,-18 10,-4,-9 10,-1,-7 10,2,-6 67,51,-39
L|||magic_carpet||||4957,3579,2292 4942,3577,2296
L|||magic_carpet||||4971,3591,2289 4945,3589,2296
L|||magic_carpet||||4976,3582,2289 4964,3581,2291
b|15||4385,3562,2506 43,7,-12 40,2,-20 63,-9,-13 46,-10,-8 25,-5,-12
b|30||5378,3000,1955 6,10,1 -3,6,0
r|12||4105,3072,2665 1,-6,-1 10,-3,-3 59,13,-32 67,16,-44 95,23,-32
b|13||4106,3066,2664 16,2,-4 13,12,-11 5,17,-17 4,18,-8 14,23,-10 116,21,-30 39,14,-13 8,1,0 5,-4,-1
r|11||4154,3031,2661 4,7,-3 8,3,-2
r|11||4509,3139,2490 79,-14,-45 69,-11,-25 106,-1,-43 149,31,-41 89,17,-41 45,25,-22 22,8,-9 39,15,-31 20,21,-11 58,36,-43 23,10,-20 36,7,-18 34,-5,-16 44,-10,-22 39,-2,-17 30,1,-17 35,4,-16 27,6,-16 29,-10,-13 12,-7,-6 8,-9,-4 18,-51,-13 9,-42,-10 -8,-15,-4
r|11||5107,3209,2233 20,-1,-10 34,2,-16 65,0,-42 29,7,-14 35,20,-21 94,17,-55 22,9,-12 20,8,-10
b|9||6553,2825,1444 16,-6,-8 27,-27,-16 32,-38,-15 3,5,-1 -10,41,-8 5,4,-1 8,-7,-5 39,-63,-27 48,16,-3
b|9||6542,2828,1447 11,-3,-3
b|30||2877,1756,2661 -12,10,7 1,44,0 10,22,0 17,21,-6 -9,26,0 2,15,-8 7,11,-7 11,5,-5 15,0,-6 63,-11,-26
b|8||6373,1740,1946 15,7,-6 14,1,-3 101,-9,-40 24,-6,-7 17,-7,-5 22,-17,-8 35,-17,-11 43,-29,-10 4,-6,-3 11,-5,-5 6,2,-2 8,17,-8 8,5,-3 16,2,-4 20,-8,-5 17,-1,-3 15,5,-6 43,29,-14 6,5,-1 10,26,-10 2,13,-4 -5,11,-3 -75,31,-12 -18,13,-2 -19,6,-3 -19,2,-8 -22,7,-8 -51,46,-22 -9,18,-8 0,23,-11 3,44,-18 -2,19,-7 -8,14,-4 -53,60,-14 -35,50,-6 -14,34,-5 -3,16,-2
b|30||3026,1904,2601 6,-2,-2
b|30||3032,1902,2599 18,2,-4 21,8,-9 35,32,-29 7,2,-4 57,-2,-25 22,6,-11 16,11,-8 26,25,-15
b|30||3234,1986,2494 5,5,-3
b|30||3239,1991,2491 57,55,-38 21,13,-11 23,7,-10
L|||magic_carpet||||4974,3587,2289 4962,3585,2291
L|||magic_carpet||||4973,3597,2289 4960,3596,2291
L|||rope_tow||1||6038,1448,1973 6080,1457,1978
b|3b||6106,2461,1850 10,14,-1 -6,3,0 -9,-4,1
L|E60|Gletscherband|magic_carpet||4.5||2992,1759,2658 2877,1756,2661
k|9||6569,2819,1436 57,-15,-41
u|Abfahrt zur Pension Waldesruh||6488,2411,1615 65,-22,-22 9,-1,-3 7,3,-4
b|8||6480,2141,1655 13,70,-5 -26,88,-17 7,41,-7 14,34,-5 0,37,-6 0,20,-2 5,12,-4
b|30||3051,1763,2656 -30,35,2 -20,21,-1
b|30||3001,1819,2657 -8,6,-1
b|7a||6332,2954,1497 50,-37,-14 21,-8,-6 35,-16,-9
r|7b||6332,2954,1497 31,-15,-11 80,-7,-25
b|Funslope||4257,3370,2571 -15,14,0 6,29,-6 32,14,-10 8,10,-7 9,3,-2 4,-2,0 -2,-3,1 -5,2,0
b|Funslope||4294,3437,2547 1,4,-2
b|Funslope||4295,3441,2545 10,7,-3 10,3,-4 9,-4,0 -3,-5,0 -3,2,0 2,4,0
b|Funslope||4323,3451,2536 19,14,-11 5,10,-4 3,41,-3 19,2,-5 16,22,-11 16,6,-1 17,-6,-3 9,7,-3 17,2,-8 49,-3,-12 38,16,-14
b|Funslope||4320,3448,2538 3,3,-2
k|1a||4498,2085,2832 30,21,-19 27,31,-50 26,41,-59 18,34,-23
r|11||5412,3000,1948 11,-1,-2
b|30||2865,1766,2668 19,1,-7 68,3,-2 26,4,0 22,5,0 11,6,-1 8,7,0 2,6,0
s|62||5426,2344,2282 96,-16,-57
b|3b||5866,2352,2013 12,-11,-7 11,0,-2 8,12,-6 2,12,-4 -14,60,-26 -16,14,-6 0,4,-1 6,2,-1 61,-16,-17 7,4,-2 -9,11,-5 -16,8,-4 -6,7,-2 -5,11,-4 2,6,-2 9,0,-1 24,-13,-13 47,-8,-20 24,-9,-8 13,-2,-4 30,8,-15 16,-1,-4 34,10,-9
r|22||6537,3338,1428 21,-1,-14 94,0,-48 6,5,-1 1,6,-1 0,21,-8
k|22||6558,3337,1414 46,18,-23 46,16,-33
r|21||6652,3369,1359 0,3,-2 31,-2,-11 1,5,0
r|21||6658,3375,1355 4,5,-5 8,1,-5
r|21||6659,3369,1356 -1,6,-1
r|21||6659,3348,1364 -7,21,-5
k|22||6650,3371,1358 2,1,-1
s|70||5074,3592,2267 51,-5,-12 48,-6,-24 79,-22,-67 32,-5,-29 12,0,-10 24,8,-17 25,15,-15
b|24||3406,2628,2679 84,-16,-47 72,-17,-28 2,-32,-11 16,-4,-2 11,2,-1 18,10,-1 59,19,-21
s|80||2561,906,3209 -16,-39,-38 1,-19,-13 8,-27,-23 16,-23,-19 21,-13,-9 28,-8,-14 102,-13,-52 99,-17,-44
s|72||5161,3210,2207 29,-13,-17 30,-7,-21 28,-3,-15 80,14,-43 21,7,-10 19,3,-7 15,8,-6 13,14,-7 10,30,-18
s|61||5440,2046,2424 -9,6,0 -5,10,-2 -17,40,-11 -16,39,-26 9,20,-20 8,9,-10 12,9,-11 27,13,-18
k|3||5621,2293,2175 16,-17,-3 35,-34,-2 20,11,-6 2,13,-6 26,27,-32 13,37,-39 11,10,-11 11,4,-7 18,2,-6 32,-13,-11 31,-17,-10 30,0,-18
k|20||5048,3581,2280 10,6,-4 16,5,-9 117,17,-63 65,27,-55
b|15||4777,3559,2360 73,16,-23 49,19,-25 33,15,-8 45,10,-16
r|19|~|5002,3636,2284 1,-11,-2 5,-3,0 15,3,-3
b|10||6106,2461,1850 19,-1,-4 14,-5,-5 17,-12,-7 26,-33,-12 8,-27,-10 7,-8,-5 26,-7,-10 34,-2,-16 34,-25,-18 9,-15,-8 31,-34,-16 27,-55,-25 4,-4,-2 6,0,-3 12,5,-3 14,42,-14 0,26,-10 23,78,-34 37,37,-26 39,22,-13
r|22||6242,3362,1585 29,44,-17 18,35,-12 11,11,-7
r|22||5614,3523,1981 88,-26,-34 32,-6,-15 41,-3,-20 10,2,-3 9,5,-4 29,25,-19 21,-1,-9 11,-4,-4 12,-8,-3 7,-10,-2 0,-5,-2 -5,-4,-2 -23,-6,-5 -7,-5,-2 -3,-10,-1 3,-9,-1 22,-31,-11 6,-24,-8 15,-14,-10 19,-8,-11 15,-14,-13
r|22||5916,3367,1802 -29,-29,-8 -19,-11,-4 -20,-12,-15 -13,-10,1 -12,-10,-14 14,-9,-5 19,-12,12 23,-16,-14 28,-18,-1 12,-41,-14 17,-13,-10 26,-4,-13 -3,8,9 -6,17,-3 1,27,-1 0,18,-13 18,4,-12 30,6,-2 54,-2,-6 9,31,-7 24,12,-4 16,32,-6 8,30,-11 -2,25,-6 14,3,-7 99,-36,-52 8,0,-4 10,5,-7
L|C38|Rotkogl I|gondola|10||~|5739,3499,1930 5384,3565,2082
b|||2259,599,3194 18,-35,5 60,-10,-14 74,4,-31 171,19,-109 105,12,-21
b|||2177,779,3244 15,-15,5 106,-8,-69 96,-10,-43 94,11,-23
s|81||2561,906,3209 18,-13,-11 18,-13,-25 13,-9,-4 91,-9,-67 96,-9,-30 125,28,-78 53,5,-19 86,7,-70 58,-7,-35 52,-6,-11 42,-14,-4 35,-13,11 48,-17,-5
b|||2620,1210,3077 196,52,-41 249,61,-56 53,34,-26 58,37,-11
b|||2541,992,3223 -94,7,16 15,76,-78 15,79,-51 18,58,-38 19,57,-25 80,27,-11 39,22,0
s|73||4171,3034,2658 0,3,-1 5,3,-2 66,-1,-24 106,-3,-74 59,-3,-27 91,9,-63 45,0,-30 51,0,-22
r|12||4332,3173,2571 -6,-3,-1 -30,-20,-6 -3,-14,0 11,-15,1 33,-6,-12
r|11||4337,3115,2553 97,11,-32 75,13,-31
r|19a||5346,3583,2093 13,2,-6 59,8,-24 30,-3,-11 14,-6,-5 13,-10,-7 6,-9,-6 26,-15,-12 96,-19,-37 130,-7,-51 10,-8,-4 2,-7,-8 -6,-10,8
r|22||6300,3452,1549 80,11,-32 37,1,-9 27,-4,-5 31,-15,-18 15,-12,-7 6,-10,-5 -6,-58,-13 4,-15,-8 24,-11,-17 19,-1,-7
s|65||5120,2590,2393 8,21,-14 36,18,-25 46,21,-17 45,24,-40 25,15,-33 35,20,-26 81,97,-104 59,35,-35
r|1||4686,2262,2616 28,40,-33 35,45,-56 46,59,-23
s|64||4934,2469,2527 19,5,-2 54,9,-30 63,10,-50 59,1,-45 19,1,-9 87,18,-40 39,3,-15 105,7,-78 71,10,-57 78,11,-50
k|3||5512,2348,2233 10,-20,-8 24,-13,-14 24,-21,1 39,-6,-28 12,5,-9
k|20||4991,3618,2284 33,1,-5 97,13,-68 50,12,-27 18,2,-8 24,-1,-10 43,-9,-17 64,-22,-35 8,-25,-12 17,-12,-9
r|19||5346,3583,2093 -1,-6,0
r|4||5561,2520,2140 19,-1,-7 2,32,-7 -1,3,0 -7,2,0
r|19a||5345,3577,2093 14,8,-6
r|21||5743,3516,1930 13,-14,-9 11,-8,-5 11,-2,-5
r|22||5745,3509,1922 14,-13,-2 16,-8,-8
b|30||5378,2993,1956 -1,2,-2
b|30||5377,2992,1956 1,1,0
r|11||5390,3025,1956 -9,-9,0
r|11||5390,3025,1956 12,-21,-7
r|11||5521,3143,1987 -40,-44,-9 -66,-50,-15 -18,-20,-6
r|11||5407,3001,1948 5,-1,0
r|11||5397,3029,1957 -7,-4,-1
b|3b||5583,2475,2144 18,22,-18 10,3,-4 10,-4,-6 17,-13,-5 47,-74,-18 21,-21,-10 20,-15,-8 36,-21,-9 45,-17,-14 29,-16,-10 5,4,-2 -2,42,-16 6,4,-2
b|3b||5845,2369,2022 6,-2,-1 15,-15,-8
L|B20|Zentrum Shuttle|funicular|||~|6582,3035,1355 6490,2948,1455`;
// F food, H hut, W toilets, P peak
const PLACES_DATA = `F|Wirtshaus Giggijoch|5029,3588
F|Rettenbachalm|4621,2763
F|Gasthof Granstein|6657,4371
W||3574,2574
W||6672,3379
F|Pizzeria Salino|6795,3519
F|Kuckuck|6721,3368
F|Giggi Tenne|6690,3410
F|Rauth-Alm|6545,2703
F|Alpengasthof Grüner|6420,2986
F|Philipp's Skihütte|6465,2934
F|Tiefenbachgletscher SB Restaurant|3481,916
F|Fire & Ice|6715,3320
F|Almrausch|6712,3338
F|Black & Orange Rockbar|6628,3042
F|Pizza-Kebap-House|6722,3334
F|Schirmbar|6702,3331
W||5005,3591
F|Bellevue|6490,3098
F|Ötzi Stadl|6634,3013
F|Gusto|6632,3101
F|Glanz & Glory|6638,3115
F|Bar Hannes|6652,3149
F|Heiners|6734,3375
F|Bergzauber|6339,2810
F|G's cafe|6736,2683
W||5650,2289
F|Nudeltopf|6680,2772
F|Milano|6619,2985
F|Werkstatt Sölden|6745,3219
F|Törggele Stub'n|6715,3226
F|Miyako|6763,3232
W||6680,2718
F|Liebelei Restaurant und Bar|6679,3268
F|Jati|6691,3260
F|Ham Ham|6718,3329
F|Wine & Dine|6618,3000
F|Eugen's Obstlerhütte|5688,3520
F|Giggijoch|5016,3584
F|Rider's Bar|6624,3116
F|Schnalser Stub‘n|6689,3314
F|Vaya|6653,3116
F|Onkel Tom|6742,3197
F|Chris & Co|6621,2987
F|Corso|6740,3304
F|Café s'Rimele|6680,3264
F|s'Finale|6468,2924
W||6752,3328
F|Cafe Pusteblume|6740,3124
F|Hotel Elisabeth|6411,2837
F|Grizlly Bar|6674,3244
W||5038,3521
W||2873,1847
F|Ötztaler Stube|6699,3096
F|Salomon Lounge|2888,1820
F|Stabele Schirmbar|5404,3017
F|Stabele Alm|5419,3017
F|Live Bar|6631,3079
F|Ad Vinum|6858,3644
F|La Fondue|6854,3449
F|Acasa Da Mamma|6447,3199
F|Grauer Bär|6748,2633
W||3497,911
F|la cucina|6794,2444
F|Juchee|6449,2991
F|Gampe|5534,3209
F|Gampe Thaya|5510,3181
F|Brückenwirt|7596,1653
F|Gasthof Zwieselstein|7678,1802
H|Gaislachalm|6174,1466
H|Alpengasthof Sonneck|6418,1545
F|'s Pfandl|6324,3015
F|Bubis Schi & Almhütte|6342,1750
F|Goldegg Alm|6253,1973
F|Löple Alm|6229,1807
H|Heide Alm|6004,1648
H|Maria's Alm|6213,3863
H|Rotkogelhütte|4138,3054
F|Sonnblick|5375,3552
F|Hühnersteign|5204,2956
F|Weinfassl|6773,3306
H|Kleblealm|7613,3084
H|Stallwiesalm|7410,3106
F|Moosalm|7110,2494
F|Die Alm|6651,3139
F|Marco's|6640,3198
F|Atiks Grill|6634,2930
F|Gasthaus Silbertal|6017,1429
H|Braunschweiger Hütte|1708,1511
F|Restaurant Schwarzkogel|3586,2571
F|Panoramaalm|6355,3432
F|Falcon|5657,2287
F|Ice Q|4632,1861
F|Marco's Grill|6654,3195
F|Schirmbar|5000,3580
F|Halli Valli Apres Ski|6689,2756
F|Restaurant Rettenbach|2866,1856
P|Linker Fernerkogel 3278|1757,810
P|Puitkogel 3345|1310,3823
P|Mutkogel 3312|2237,503
P|Tiefenbachkogel 3309|2208,706
P|Innere Schwarze Schneide 3369|2308,952
P|Pitztaler Jochköpfle 3023|2209,1814
P|Nördlicher Polleskogel 3032|2231,1967
P|Dreizeiger 2980|2548,2027
P|Zweizeiger 2975|2665,2086
P|Roter Turm 2966|2923,2444
P|Rotkogel 2947|3705,3116
P|Roßkirpl 2942|3798,3300
P|Breitlehner 2794|4399,3909
P|Lange Wand 2876|4672,4132
P|Grieskogel 2909|4806,4288
P|Pollesfernerkopf 3015|2152,2080
P|Gschrappkogel 3194|1569,2820
P|Wassertalkogel 3247|1513,3103
P|Gaislachkogel 3056|4607,1867
P|Schwarzseekogel 2931|3618,2897
P|Äußere Schwarze Schneide 3257|3872,1637
P|Karleskopf 2901|1738,1670
P|Nederkogel 3163|6693,102
P|Schwarzkogel 3016|3184,2864
P|Einzeiger 2961|2814,2262
P|Vorderer Einzeiger 2985|2976,2664
P|Gigijoch 2520|4428,3390
P|Kreuzkogel 2658|5468,4280
P|Mittagskogel 2825|7095,449
P|Karleskogel 3106|2371,1616
P|Gratl 2549|4897,2432
P|Hoher Nachtberg 1865|7065,1716
P|Südlicher Polleskogel 3008|2211,1941
P|Wildes Mannle 3063|1723,2520`;
// Places to stay: name|x,y|type|address|other names
const STAYS_DATA = `A CASA Amethyst|6546,2703|apartment|Innerwaldstraße 5|Rautalm
A Casa Saphir|6988,4093|apartment|Schrofenweg|
A Casa Smaragd|6897,3563|apartment|Rechenaustraße 23|
A CASA Türkis|6727,3184|apartment|Achweg 6|
Agostini‘s Chalet|6762,2438|apartment||
Aliona|6929,2535|apartment|Plattestraße 6|
Alois Scheiber|7186,2310|guest_house|Moosstraße 1|
Alpen Diamond|6372,2868|chalet|Innerwaldstraße 41|
Alpenapart Saphir|6826,2748|apartment|Oberwindaustraße 25|
Alpenhäusl|6785,3239|guest_house|Gemeindestraße 6|
Alpresort Tiroler Adler|6450,3217|guest_house|Seestraße 34|Tiroler Adler
Altes Holzhaus|6400,3447|hotel|Panoramastraße 55|
Am Hof|6725,3058|hotel|Auweg 12|Hotel am Hof
Am Trogwohl|6364,2887|chalet|Innerwaldstraße 47a|
Andis Almdorf|6326,3027|guest_house||
Andy|6590,3078|apartment||
Apart Arno|6533,3306|guest_house|Panoramastraße 24|Villa Arno
Apart Benedikt|6742,3395|guest_house|Dorfstraße 36|Gästehaus Prantl
Apart Elias|6942,4056|apartment|Brunnenweg 1|
Apart Ida|6961,4008|apartment|Söldenkogelweg 1|
Apart L!fe|6606,3083|apartment||
Apart Mare|6828,2460|apartment|Siedlungsweg 1|
Apart Tyrolis|6663,2990|apartment|Dorfstraße 63|
Apart-Garni Enzian|6821,2900|apartment|Windaustraße 21|
Apartement Linser|6650,3035|apartment|Dorfstraße 43|
Appartement Arnika|6438,2853|apartment|Adlerweg 6|
Appartement Avenzio|6674,2842|apartment||
Appartement Belledonne|6310,2961|guest_house|Plörweg 8|
Appartement Belmonte|6448,3295|guest_house|Bichlweg 5|Haus Geierwallihof
Appartement Bichl|6422,3318|guest_house|Bichlweg 4|
Appartement Christl|6434,3353|guest_house|Panoramastraße 29|
Appartement Fender Hof|6486,3627|guest_house|Schönblickweg 2|Fenderhof
Appartement Ferienglück|6506,3186|guest_house|Panoramastraße 1|
Appartement Hemmi|6811,2836|apartment|Oberwindaustraße 55|
Appartement im Winkel|6772,2378|apartment|Mühlenweg 6|
Appartement Kneisl|6421,2852|apartment|Adlerweg 4|
Appartement La Luna|6437,3316|guest_house|Bichlweg 2|Appt. La Luna
Appartement Rosmarie|6529,3617|guest_house|Sonnleithenweg 6|
Appartement Schöpf|6709,3432|apartment|Giggijochstraße 7|
Appartement Windau|6807,2847|guest_house|Oberwindaustraße 59|Pension Windau
Appartementhaus A CASA Kristall|7004,4088|apartment||
Appartements Schöpf|6512,3643|guest_house|Sonnleithenweg 1|
Appartment Kalkus|6430,2805|guest_house||
Appartment Toni|6148,1135|hotel|Venterstraße 3|
Appt. Almhof|6511,2886|guest_house|Unterwaldstraße 18|
Appt. Ideal|6818,3307|apartment|Gemeindestraße 32|
Appt. Jessi|6797,3272|apartment|Gemeindestraße 22|
Appt. Montanara|6428,3108|apartment|Außerwaldstraße 4|
Appt. Nicola|6482,3327|apartment|Panoramastraße 30|
Appt. Oskar|6666,3456|apartment|Giggijochstraße 10|
Appt. Rechenau|6869,3592|apartment|Rechenaustraße 1|
Appt. Renate|6523,2778|apartment|Unterwaldstraße 28|
Appt. Zuckerhütl|6442,2844|apartment|Zirmweg 10|
Bäckelarwirt|6740,2681|hotel|Dorfstraße 125|
Bairlasshof|6614,4370|guest_house||
Bauernhaus Martinus|6778,2625|apartment|Dorfstraße 137|
Beim Brunnen|6811,2378|apartment|Mühlenweg 12|
Bellavista|6937,2609|apartment|Plattestraße 3|
Bergblick|6860,2857|guest_house|Windaustraße 31|Haus Bergblick
Berggeist Sölden|6781,2394|guest_house|Mühlenweg 3|
Berghof Sölden - anno 1588|6519,3232|guest_house|Panoramastraße 16|
Bubis Private Homes|6378,2963|apartment|Außerwaldstraße 25|
Bubis Private Homes|6389,2972|apartment|Außerwaldstraße 24|
Camping Sölden|6846,2628|camp_site|Wohlfahrtstraße 22|
Casa Bianco|6449,2758|guest_house||
Chalet Sölden|6853,3652|chalet||
Chalet Zwieselstein|7705,1805|apartment|Kühtrainstraße 18|
Charly|6410,2798|guest_house||
Corso Living Apart|7000,2475|apartment||
Cristallo|6768,2977|apartment|Windaustraße 6|
Das Central|6698,3092|hotel|Auweg 3|Hotel Central
De Kupi's|7001,2451|apartment||
die berge|6728,3205|hotel|Gemeindestraße 2|
Dorfblick|6526,3214|guest_house|Panoramastraße 10|
Dorfstrasse 160|6692,2678|apartment||
Elizabeth|6404,2836|hotel||
Falkner Ignaz|6756,3160|apartment|Granbichlstraße 27|
Falkner|6486,3309|guest_house||
FENDER Bed & Breakfast|6747,3276|guest_house|Gemeindestraße 7|
Ferienhaus & Landhaus Austria|6642,2990|chalet|Dorfstraße 65|
Ferienhaus Waldele|6784,3338|chalet|Waldelestraße 4|
Ferienheim Reinhard|6552,3695|guest_house|Sonnleithenweg 5|Haus Reinhard
Ferienhof Sonnschein|6891,3490|apartment|Rechenaustraße 33|
Ferienwohnung Kneisl|6831,4020|apartment|Talweg 17|
Ferienwohnung Mario|6161,1145|hotel|Venterstraße 1|
Fidelis Riml|6868,3523|guest_house|Rechenaustraße 20|
Fiegl|6794,3111|hotel||
Forsthaus Falkner|6986,2508|apartment|Plattestraße 21|Felsenheim Tirol
Franzele|6386,2865|guest_house||
Frühstückspension Maier|6849,2740|guest_house|Oberwindaustraße 21|Gästehaus Maier
Gaislachkogel|6701,2792|apartment|Dorfstraße 103|
Garberhof|6625,3176|hotel|Rettenbachstraße 3|
Garni Bellaria|6765,3207|hotel|Granbichlstraße 3|Hotel Birkenhof
Garni Concordia|6724,3483|apartment|Sandstraße 12|
Garni Eden|6771,3285|guest_house|Gemeindestraße 26|
Garni Ferienhaus Raphaela|6775,2380|apartment|Mühlenweg 8|
Garni Jaqueline|6816,2563|guest_house|Ebeneweg 1|Haus Jaqüline
Garni Jessica|6780,3359|chalet|Waldelestraße 8|
Garni Nadine|6463,2748|guest_house||
Garni Rustica|6784,2890|apartment|Windaustraße 38|
Gästehaus Arnold|6398,2821|guest_house||
Gästehaus Arnold|6610,2986|guest_house|Dorfstraße 118|
Gästehaus Birkenhof|6748,3198|guest_house|Granbichlstraße 1|
Gästehaus Dr. Riml|6781,3351|guest_house|Waldelestraße 6|
Gästehaus Emil|6439,3021|guest_house|Außerwaldstraße 11|Haus Emil
Gästehaus Klotz|6944,2513|apartment|Plattestraße 12|
Gästehaus Kneisl|6651,3097|guest_house|Auweg 4|
Gästehaus Marco|6365,3046|guest_house||
Gästehaus Prantl|6864,3538|guest_house|Rechenaustraße 18|
Gästehaus Riml|6762,3269|guest_house|Gemeindestraße 16|
Gästehaus Sternberger|6943,4010|chalet||
Gästehaus Talblick|6454,3178|guest_house|Seestraße 22|Haus Talblick
Gästehaus Tauferer|6863,2438|guest_house|Dorfstraße 157|Haus Tauferer
Gästehaus Veit Fiegl|6357,3035|guest_house|Rettenbachlweg 1|Haus Veit Fiegl
Gasthof Bodenegg|6118,1082|guest_house|Bodeneggstraße 3|
Gasthof Felsenstuberl|6375,2823|hotel||
Gasthof Grauer Bär|6742,2629|hotel|Dorfstraße 172|Grauer Bär
Glanz & Glory Hotel|6716,3355|hotel|Dorfstraße 50|
Gletscherblick|6674,3303|guest_house||
Gotthard|6640,2854|apartment|Dorfstraße 154|Appt. Gotthard
Granbichlhof|6882,3012|guest_house|Granbichlstraße 60|
Grüner Hof|6298,2946|guest_house|Plörweg 14|
Grünwald Resort Panoramaalm|6377,3426|chalet|Panoramastraße 43|Haus Alpenhof
Gurglerhof|6621,2942|guest_house|Dorfstraße 136|
Gustls Ferienhäusl|6822,2810|guest_house|Oberwindaustraße 43|
Harald|6455,3184|guest_house|Seestraße 24|Haus Harald
Harmonie|6508,2727|guest_house||
Haus Albin|6772,3639|apartment|Brückenweg 4|
Haus Alexander|6641,3001|guest_house|Dorfstraße 57|
Haus Almrausch|6781,3647|guest_house|Brückenweg 2|
Haus Alois|6519,3310|guest_house|Panoramastraße 26|
Haus Alois|6698,3730|guest_house|Hangweg 6|
Haus Alpenblick|6404,2812|guest_house||
Haus Alpenrose|6746,3497|guest_house|Sandstraße 5b|
Haus am Hang|6523,3200|apartment|Panoramastraße 8|
Haus am Wildbach|6870,2848|guest_house|Windaustraße 33|
Haus Amaris am See|6444,3164|guest_house|Seestraße 20|Haus am See
Haus an der Gletscherstrasse|6765,2475|guest_house|Höhenweg 1|
Haus Andre Arnold|6708,3069|guest_house|Auweg 10|
Haus Andreas|7564,1503|apartment|Gurglerstraße 33|
Haus Angerer|6779,2996|apartment|Windaustraße 2|
Haus Annabel|6792,3508|guest_house|Dorfstraße 6|
Haus Anneliese|6667,2825|guest_house|Dorfstraße 99|
Haus Anton|6756,2665|guest_house|Dorfstraße 127|
Haus Arnold Georg|6657,2926|guest_house|Dorfstraße 79|
Haus Astoria|6681,3502|guest_house|Hainbachweg 17|
Haus Barbara|6738,3386|guest_house|Dorfstraße 40|
Haus Bernadette|6747,3479|guest_house|Sandstraße 9|
Haus Birkenheim|6912,2656|guest_house|Oberwindaustraße 2|
Haus Brandlehof|6565,3447|guest_house|Brandleweg 3|
Haus Brunnenberg|6824,2823|guest_house|Oberwindaustraße 47|
Haus Carmen|6754,2912|apartment|Windaustraße 26|
Haus Christian|6758,3451|guest_house|Alpenweg 2|
Haus Columbia|6867,3551|apartment|Rechenaustraße 14|
Haus Corona|6718,3215|apartment|Achweg 3|
Haus Crystal|6323,3083|guest_house|Rettenbachlweg 26|Haus Cystal
Haus Daniela|6820,3369|guest_house|Feldweg 3|
Haus der Bergfreunde|6888,2992|apartment|Granbichlstraße 64|
Haus Edmund|6379,2880|guest_house||
Haus Ehrenreichen|6696,3353|hotel|Dorfstraße 48|
Haus Erbhof|6371,2849|guest_house||
Haus Erwin|6414,3161|guest_house|Seestraße 15|
Haus Falkner|6860,2723|guest_house|Oberwindaustraße 17|
Haus Felseneck|6816,2625|guest_house|Dorfstraße 143|
Haus Fernblick|6537,3244|guest_house|Panoramastraße 14|
Haus Florian|6556,2753|guest_house||Appt. Florian
Haus Fontana|6809,3072|guest_house|Granbichlstraße 52|
Haus Fr. Kneisl|6415,2819|guest_house||
Haus Fridolin|6451,3108|apartment|Außerwaldstraße 2|
Haus Frühlingsheim|6864,3009|chalet|Dorfblickweg 3|
Haus Gabriella|6725,3434|guest_house|Giggijochstraße 3|
Haus Gerold|6635,2881|guest_house|Dorfstraße 150|
Haus Gondelblick|6822,2909|guest_house|Windaustraße 19|
Haus Hanni|6358,2848|guest_house|Rauthweg 6|
Haus Hohenfels|6798,3098|guest_house|Sonnenwinklweg 2|
Haus Hugo|6711,3733|guest_house|Hangweg 4|
Haus Innsbruck|6744,3033|guest_house|Auweg 16|
Haus Isabell|6778,3470|guest_house|Dorfstraße 18|
Haus Jasmin|6790,3283|guest_house|Gemeindestraße 24|
Haus Jörgele|6774,2905|apartment|Windaustraße 30|
Haus Karin|6776,2968|guest_house|Windaustraße 10|
Haus Kathrin|6644,3674|apartment|Lochlehnstraße 6|
Haus Kindl|6840,2751|guest_house|Oberwindaustraße 27|
Haus Klotz|6799,3144|guest_house|Granbichlstraße 33|
Haus Landers|6967,3954|apartment||
Haus Lärchenpark|6784,3368|guest_house|Waldelestraße 10|
Haus Lorenzi|6724,3388|guest_house|Dorfstraße 38|
Haus Lydia|6361,2833|guest_house|Rauthweg 3|
Haus Magda|6437,3034|guest_house|Außerwaldstraße 9|
Haus Manfred|6742,3428|guest_house|Giggijochstraße 1|
Haus Marcell|6669,3654|apartment|Lochlehnstraße 11|
Haus Markus|6637,2867|guest_house|Dorfstraße 152|
Haus Melisande|6412,3444|apartment|Panoramastraße 54|
Haus Michäl|7053,2366|apartment|Föhrenweg 8|
Haus Montjola|6386,2988|guest_house||
Haus Morandell|6757,3516|guest_house|Sandstraße 6|
Haus Pia|6869,2790|guest_house|Oberwindaustraße 28|
Haus Pirmin|6777,2977|apartment|Windaustraße 8|
Haus Pitzwald|6842,2383|apartment|Pitzestraße 7|
Haus Raimund|6508,3490|guest_house|Sonnleithenweg 2|
Haus Rehwinkl|6399,3161|guest_house|Seestraße 17|Haus Rehwinkel
Haus Ria|6843,2874|guest_house|Windaustraße 27|
Haus Rolandseck|6534,3174|guest_house|Panoramastraße 2|
Haus Romana|6773,2668|guest_house|Wohlfahrtstraße 14|
Haus Romana|6930,2560|apartment|Plattestraße 9|
Haus Schönblick|6905,3574|hotel|Rechenaustraße 19|
Haus Schultes|6655,2938|guest_house|Dorfstraße 75|
Haus Schwalbennest|6847,3061|guest_house|Dorfblickweg 2|
Haus Seeblick|6437,3236|guest_house|Seestraße 40|
Haus Seeblick|6446,3235|guest_house|Seestraße 40a|
Haus Seppl|6444,3367|hotel||
Haus Serafin|6633,3091|guest_house|Dorfstraße 29|
Haus Sieglinde|6591,3074|apartment|Dorfstraße 100|
Haus Sommerstube|6536,3681|guest_house|Sonnleithenweg 3|Appt. Sommerstube
Haus Sonja|6471,3094|guest_house|Seestraße 1|
Haus Sonnenbichl|6462,2952|guest_house|Unterwaldstraße 4|
Haus Sonnenhang|6357,3091|guest_house||
Haus Sonnenheim|6708,3525|guest_house|Hainbachweg 11|
Haus Sonnwend|6793,2903|apartment|Windaustraße 36|
Haus Stefanie|6497,2733|guest_house||
Haus Steinrösl|6473,2753|guest_house||
Haus Tanja|6782,3481|guest_house|Dorfstraße 16|
Haus Tannenwald|6363,2863|guest_house|Innerwaldstraße 43|
Haus Ulrich|6742,3302|guest_house|Uferweg 12|
Haus Verena|6804,2897|guest_house|Windaustraße 40|
Haus Vier Jahreszeiten|6690,3070|guest_house|Auweg 8|
Haus Viertler|6833,2738|guest_house|Oberwindaustraße 23|
Haus Wachter|6849,3570|guest_house|Rechenaustraße 8|
Haus Waldesrand|6797,3132|guest_house|Granbichlstraße 42|
Haus Werner|6659,2915|guest_house|Dorfstraße 81|
Haus Wiesenblick|6340,3080|guest_house||
Haus Wilhelm|6829,2889|guest_house|Windaustraße 23|
Haus Windachschlucht|6858,2794|guest_house|Oberwindaustraße 30|
Haus Wolfgang|6780,2472|guest_house|Höhenweg 3|
HEART - Manufaktur Appartements|6326,3001|guest_house|Plörweg 6|
Hirschenhof|6807,2419|guest_house|Pitzestraße 1|
Hochstatt Appartements|7698,1657|guest_house|Hochstattweg 15|
Hotel Alpenfriede|5490,3604|hotel|Hochsöldenstraße 5|
Hotel Bergland Sölden|6597,3002|hotel|Dorfstraße 114|Hotel Bergland
Hotel Bruno|6439,3005|hotel|Außerwaldstraße 15|
Hotel Dominic|6675,3286|hotel||
Hotel Enzian|5456,3611|hotel|Hochsöldenstraße 7|
Hotel Erhart|6778,2926|hotel|Windaustraße 24|
Hotel Garni Berheim|6766,3145|guest_house|Granbichlstraße 29|Pension Bergheim
Hotel Garni Birkenhof|6774,3195|hotel|Granbichlstraße 5|
Hotel Garni Hainbacher Hof|6741,3528|hotel||
Hotel Hochsölden|5387,3639|hotel|Hochsöldenstraße 24|
Hotel Hubertus|6632,3056|hotel|Dorfstraße 35|
Hotel Regina|6685,2803|hotel|Dorfstraße 101|Regina Hotelsuites
Hotel Schöne Aussicht|5523,3605|hotel|Hochsöldenstraße 3|
Hotel Sunny|6865,3450|hotel|Rechenaustraße 41|
Hotel Valentin|6686,2761|hotel|Dorfstraße 109|
Hotel Vaya|6655,3110|hotel|Auweg 2|
Hotel: das Zentrum|6766,3237|hotel|Gemeindestraße 8|
Innerwald|6372,2840|guest_house||
International House Sölden|7511,1493|hotel||
Juwel|6381,3001|guest_house||
Karlinger|6430,3342|guest_house||
Kristiania|6768,3184|apartment|Granbichlstraße 9|
Landhaus Erich|6807,2953|guest_house|Windaustraße 7|Haus Erich
Landhaus Falkner|6815,3292|apartment|Gemeindestraße 30|
Landhaus Fiegl|6821,2843|guest_house|Oberwindaustraße 57|Landhaus Fiegl Stefan
Landhaus Grüner|6840,3658|chalet||
Landhaus Hermann|6450,3196|hotel|Seestraße 26|Pension Hermann
Landhaus Martinus|6780,2658|apartment|Dorfstraße 129|
Landhaus Sepp Santer|6436,3121|guest_house|Seestraße 3|Landhaus Sepp santer
Landhaus Thaler|6750,3023|apartment|Auweg 18|
Le Jardin|6669,2927|apartment|Dorfstraße 77|
Leiter|7035,2427|guest_house|Moosalmstraße 1|
Leni Mountainchalet|6269,3807|chalet||
Leni|6529,2875|guest_house||
Liebe Sonne|6686,3327|hotel||
Martin|6398,2881|guest_house||
Martina|6808,2924|guest_house|Windaustraße 15|
Miramonte|6853,2710|guest_house|Oberwindaustraße 15|Bellmonte
Neue Post|7648,1739|hotel|Gurglerstraße 1|
Panoramablick|6469,3194|hotel|Seestraße 28|
Parkhotel Sölden|6700,3192|hotel|Achweg 2|
Paulelas|6538,2773|guest_house||Ferienhof Paulelas
Pension Andreas|6833,3102|guest_house|Granbichlstraße 35|
Pension Bellevü|6477,3112|guest_house|Seestraße 14|
Pension Bergkristall|6407,3267|guest_house|Seestraße 27|Haus Bergkristall
Pension Bergsee|6831,2375|guest_house|Pitzestraße 14|
Pension Edelweiß|6753,3418|guest_house|Dorfstraße 26|
Pension Grünwald|6421,3436|guest_house|Panoramastraße 46|
Pension Klaus|6445,2992|guest_house|Außerwaldstraße 17|Gästehaus Klaus
Pension Maria Theresia|6799,3358|guest_house|Feldweg 4|
Pension Mina|6616,3170|hotel|Rettenbachstraße 5|Haus Mina
Pension Neururer|6432,3252|guest_house|Seestraße 44|Haus Neururer
Pension Pitze|6767,2385|guest_house|Mühlenweg 2|
Pension Post|7649,1723|hotel|Gurglerstraße 3|
Pension Viktoria|6790,2461|guest_house|Ötztaler Gletscherstraße 4|
Pension Wieser|6446,3381|hotel||
Pension Willy|6824,2370|guest_house|Pitzestraße 12|
Pension Zur alten Mühle|6684,3660|guest_house|Lochlehnstraße 9|
Peter|6386,2801|hotel||
Rangger|6485,3302|guest_house|Panoramastraße 23|
Reinstadler|6726,2722|apartment|Wohlfahrtstraße 4|
Residenz Allegra|6457,3129|guest_house|Seestraße 18|
Residenz Sonnalp|6896,2698|apartment|Oberwindaustraße 10|
Residenz Tamara|6667,3316|hotel|Dorfstraße 60|
Residenz Zwieselstein|7654,1849|apartment||
Riders In|6610,3108|hotel|Dorfstraße 92|
Royal|6365,3009|hotel||
Rubin|6772,3162|guest_house|Granbichlstraße 25|
Scheiber|6690,2821|guest_house|Kirchfeldweg 2|
Schönblick Apart|6893,3564|apartment|Rechenaustraße 23|
Secret Solden|6811,2729|hotel||
Skihotel Edelweiss|5427,3622|hotel|Hochsöldenstraße 9|
Sölden Lounge|6403,3174|apartment|Seestraße 19|
Sölderhof|6779,3314|hotel||
Sonnenvilla Anna|6758,3301|guest_house|Gemeindestraße 11|
Sonnhof|6414,2879|guest_house||
Sportalm|6880,2671|hotel|Oberwindaustraße 1|
Sporthotel Alpina|6601,3180|hotel|Rettenbachstraße 4|Hotel Alpina
sportlers lodge Sölden|6789,2449|hotel|Dorfstraße 202|
Sportpension Carinthia|6761,3473|hotel|Alpenweg 6|Pension Carinthia
Stabelealm|7681,2378|guest_house|Brunnenbergalm 2|
Studio Giggi Tenne|6652,3449|apartment|Giggijochstraße 12a|
Sunside|6348,3023|guest_house||
Talhütte Zwieselstein|7600,1711|guest_house|Gurglerstraße 4|
The Black by Regina|6654,3649|guest_house|Lochlehnstraße 15|Pension Olympia
The Classic by Regina|6765,3483|guest_house|Dorfstraße 14|Pension Mirabell
The Deluxe by Regina|6731,3250|guest_house|Gemeindestraße 3|ALP deluxe
The Lodge by Regina|6762,3501|guest_house|Sandstraße 3|
The Peak Hotel|6431,3446|guest_house||
The Residence by Regina|6692,2832|guest_house|Kirchfeldweg 4|
The River by Regina|6777,3769|guest_house|Schmiedhofstraße 22|Regina's Residenz
The View by Regina|6455,3404|guest_house|Panoramastraße 35|Regina's Alpenpanorama, Haus Silvia
Toni’s Ferienheim|6504,3199|hotel|Panoramastraße 3|Toni's Ferienheim
Trofana|6876,3461|apartment|Rechenaustraße 37|
Tyrolerhof|6665,3252|hotel|Dorfstraße 70|
Valentin|6754,2613|chalet|Dorfstraße 174|
Vizensn Living - Apart|6804,3401|apartment|Waldelestraße 22|
Vizensn Living - Zimmer & Apart|6827,3455|guest_house|Rechenaustraße 56|
Waldcafe|6459,2766|hotel||
Waldhäusl|6979,2472|apartment||
Wiesenrand|6884,3533|guest_house|Rechenaustraße 27|
Wildmoos|7026,2412|apartment|Wildmoosstraße 1|Appt. Wildmoos
Zur Bergwelt|6777,2939|guest_house|Windaustraße 16|`;
// colour|number|mapped metres|top|bottom|metres dropped in the steepest 100 m|metres of run at 0-10,10-20,20-30,30-45,45+ % gradient
const RUN_STATS = `b|13|3076|2664|2275|35|570,1210,950,330,50
b|15|4248|2592|2277|40|720,1160,1630,730,30
b|32|1782|3243|2971|34|620,390,440,340,0
b|38|3845|3244|2794|35|1070,1110,1290,420,0
b|33|3369|3219|2655|39|480,890,990,960,60
r|36|1941|3046|2791|49|320,400,540,500,200
k|25|1193|2961|2563|49|60,250,160,400,330
k|14|2608|2739|2281|56|250,500,930,560,380
b|23|1298|2665|2499|30|430,480,310,90,0
r|5|2364|2527|2033|46|140,370,1010,720,150
b|2|2872|2425|1946|35|380,1040,1040,430,0
r|4|1919|2616|2126|50|250,320,370,880,110
s|Gaislachalm|4171|2207|1711|55|740,1740,940,480,290
k|3|3289|2422|1850|54|210,350,570,1600,590
k|7|953|1929|1600|43|0,80,140,720,20
r|11|4024|2661|1946|46|570,790,1360,1200,150
b|30|5809|2668|1954|33|2310,2300,1170,100,0
r|21a|394|1414|1353|18|30,370,0,0,0
b|39|4688|3194|2789|34|760,2180,1590,200,0
b|1b|2427|2532|2174|30|660,1030,660,90,0
b|7a|3259|1908|1468|24|860,1880,500,30,0
b|6|1740|2144|1907|21|340,1290,130,0,0
r|12|2111|2665|2278|45|420,710,620,330,50
b|24|3215|2762|2500|40|1120,1140,670,290,30
b|Mini|205|2309|2277|22|70,50,90,0,0
r|16|1124|2463|2273|39|280,450,270,130,0
s|71|785|2370|2125|56|120,140,180,110,240
k|41|906|3243|2964|60|80,210,190,230,200
r|1|2900|3039|2504|52|230,1310,880,360,140
b|50|751|1551|1461|33|80,270,370,50,0
b|40|401|2848|2783|29|70,230,80,30,0
b|8/10|1116|1609|1494|19|580,470,70,0,0
r|18|1521|2665|2377|39|300,520,430,260,20
k|31|1262|2991|2668|57|220,270,150,370,260
r|19|1807|2323|2082|47|660,570,270,260,70
b|6/3b|420|2175|2144|13|330,90,0,0,0
b|9|1099|1494|1360|23|430,470,220,0,0
b|3a|972|2422|2264|32|250,410,200,120,0
r|2a|634|2372|2198|41|20,140,240,240,0
b|35|1015|2991|2855|34|450,410,70,90,0
b|34|933|3042|2745|36|10,10,300,610,10
r|21|2000|1985|1345|30|70,300,1470,190,0
k|22a|453|1802|1655|40|0,0,230,210,20
b|8|2661|1946|1609|29|1180,1040,420,30,0
b|3b|1716|2144|1849|29|180,1220,250,90,0
r|7b|181|1497|1461|20|0,140,50,0,0
b|Funslope|824|2571|2461|21|270,380,190,0,0
k|1a|325|2832|2681|67|0,60,30,50,190
s|62|151|2282|2225|40|0,0,30,130,0
r|22|3354|1981|1356|37|730,1040,1010,570,30
k|22|162|1414|1357|38|0,0,70,70,20
s|70|441|2267|2093|58|10,70,60,90,220
s|80|654|3209|2997|38|0,10,300,330,20
s|72|468|2207|2063|41|0,80,140,250,0
s|61|371|2424|2326|42|70,70,70,170,0
k|20|962|2284|2093|51|40,80,270,370,210
b|10|1232|1850|1609|28|30,730,480,0,0
s|81|1192|3209|2854|55|220,220,130,330,300
s|73|655|2658|2415|48|0,60,140,260,200
r|19a|729|2093|1922|30|30,50,610,50,0
s|65|772|2393|2099|55|10,90,60,440,180
s|64|922|2528|2151|55|20,50,110,310,440`;
// Colours on the resort's own status page, soelden.com, 25 Dec 2026
const OFFICIAL = {b: '1b 2 3a 3b 6 7a 8 9 10 13 15 23 24 30 32 33 34 38 39 40 50', r: '1 2a 4 5 5a 11 12 16 18 19 21 21a 22 36', k: '1a 3 7 14 20 22a 25 31 41', s: '60 61 62 63 64 65 70 71 72 73 80 81 Gaislachalm'};
