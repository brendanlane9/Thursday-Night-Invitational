import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  collection,
  getDocs,
  writeBatch,
} from 'firebase/firestore';
import {
  Upload,
  Camera,
  Trophy,
  Users,
  ChevronDown,
  ChevronUp,
  Download,
  Target,
  Edit3,
  Plus,
  Minus,
  Check,
  CheckCircle2,
  RotateCcw,
  Clock,
  Trash2,
  Code2,
  Copy,
  AlertCircle,
  X,
  RefreshCw,
  Lock,
  Unlock,
  UserPlus,
  Save,
  BarChart3,
  Search,
  ArrowUpDown,
  Calendar,
  BookOpen,
  Settings,
  HelpCircle,
} from 'lucide-react';

// ============================================================================
// FIREBASE INITIALIZATION (OUTSIDE COMPONENT PER MANDATORY PATTERN)
// ============================================================================

const rawFirebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : typeof window !== 'undefined' && window.__firebase_config
    ? JSON.parse(window.__firebase_config)
    : null;

const firebaseApp = rawFirebaseConfig ? initializeApp(rawFirebaseConfig) : null;
const auth = firebaseApp ? getAuth(firebaseApp) : null;
const db = firebaseApp ? getFirestore(firebaseApp) : null;
const appId =
  typeof __app_id !== 'undefined' && __app_id
    ? __app_id
    : 'thursday-night-invitational-2026';

// ============================================================================
// DEFAULT SEED DATA: 14 OFFICIAL 2-MAN TEAMS & 9-WEEK TRACKMAN SCHEDULE
// ============================================================================

const INITIAL_TEAMS = [
  {
    id: 't1',
    name: 'Stillson Strokes',
    manualPriorWins: 0,
    players: [
      { id: 'p1', name: 'John Suckow', hcp: '6.4', aliases: ['JOHN SUCKOW', 'J SUCKOW', 'SUCKOW'] },
      { id: 'p2', name: 'Joe Patalano', hcp: '14.2', aliases: ['JOE PATALANO', 'JPATALANO', 'PATALANO'] },
    ],
  },
  {
    id: 't2',
    name: 'Piss Missiles',
    manualPriorWins: 0,
    players: [
      { id: 'p3', name: 'David Amthor', hcp: '10.0', aliases: ['DAVID AMTHOR', 'DAMTHOR', 'AMTHOR'] },
      { id: 'p4', name: 'Ryan LaPak', hcp: '12.0', aliases: ['RYAN .L', 'RYAN L', 'RYAN LAPAK', 'LAPAK'] },
    ],
  },
  {
    id: 't3',
    name: "Fauci's Diaries",
    manualPriorWins: 0,
    players: [
      { id: 'p5', name: 'Mark Kremheller', hcp: '10.0', aliases: ['MARK KREMHELLER', 'MKREMHELLER'] },
      { id: 'p6', name: 'Justin Ziccardi', hcp: '12.0', aliases: ['JUSTIN Z', 'JUSTIN ZICCARDI', 'ZICCARDI'] },
    ],
  },
  {
    id: 't4',
    name: "Birdies Aren't Real",
    manualPriorWins: 0,
    players: [
      { id: 'p7', name: 'Alex Yee', hcp: '8.0', aliases: ['ALEX_YEE', 'ALEX YEE', 'AYEE'] },
      { id: 'p8', name: 'Rob Chapruet', hcp: '12.0', aliases: ['ROB CHAPRUET', 'ROBERT CHAPRUET', 'CHAPRUET'] },
    ],
  },
  {
    id: 't5',
    name: 'BLY Birdies',
    manualPriorWins: 0,
    players: [
      { id: 'p9', name: 'Erik Kremheller', hcp: '5.8', aliases: ['ERIK KREMHELLER', 'EKREM', 'KREMHELLER'] },
      { id: 'p10', name: 'Chris Faherty', hcp: '13.6', aliases: ['CHRIS FAHERTY', 'CFAHERTY', 'FAHERTY'] },
    ],
  },
  {
    id: 't6',
    name: 'Fore Roses',
    manualPriorWins: 0,
    players: [
      { id: 'p11', name: 'Ethan Schneider', hcp: '8.0', aliases: ['ETHAN SCHNEIDER', 'ESCHNEIDER', 'SCHNEIDER'] },
      { id: 'p12', name: 'Nathan Miller', hcp: '12.0', aliases: ['NATHAN MILLER', 'NMILLER', 'MILLER'] },
    ],
  },
  {
    id: 't7',
    name: 'Two Dads One Putt',
    manualPriorWins: 0,
    players: [
      { id: 'p13', name: "Matt O'Connor", hcp: '10.6', aliases: ["MATT O'CONNOR", 'MOCONNOR', 'OCONNOR'] },
      { id: 'p14', name: 'Cam Smith', hcp: '19.1', aliases: ['CAMERON SMITH', 'CAM SMITH', 'CSMITH'] },
    ],
  },
  {
    id: 't8',
    name: 'All In The Hips',
    manualPriorWins: 0,
    players: [
      { id: 'p15', name: 'Taylor Ranney', hcp: '10.0', aliases: ['TAYLOR R', 'TAYLOR RANNEY', 'TRANNEY'] },
      { id: 'p16', name: 'Jordan Ranney', hcp: '12.0', aliases: ['JORDAN RANNNEY', 'JORDAN RANNEY', 'JRANNEY'] },
    ],
  },
  {
    id: 't9',
    name: 'Fellowship of the Swing',
    manualPriorWins: 0,
    players: [
      { id: 'p17', name: 'Evan Whitman', hcp: '10.0', aliases: ['EVAN WHITMAN', 'EWHITMAN', 'WHITMAN'] },
      { id: 'p18', name: 'Joe Lennon', hcp: '8.2', aliases: ['JOE LENNON', 'JLENNON', 'LENNON'] },
    ],
  },
  {
    id: 't10',
    name: 'Shotgun Power',
    manualPriorWins: 0,
    players: [
      { id: 'p19', name: 'Brendan Lane', hcp: '+1.3', aliases: ['BRENDANPLANE', 'BRENDAN LANE', 'B LANE', 'BLANE'] },
      { id: 'p20', name: 'Jeff Swan', hcp: '1.0', aliases: ['JSWAN', 'J SWAN', 'JEFF SWAN', 'SWAN'] },
    ],
  },
  {
    id: 't11',
    name: 'Knicks in 5',
    manualPriorWins: 0,
    players: [
      { id: 'p21', name: 'Nicholas Piletto', hcp: '23.0', aliases: ['NICK PILETTO', 'NICHOLAS PILETTO', 'N PILETTO', 'PILETTO'] },
      { id: 'p22', name: 'Ryan Murphy', hcp: '2.0', aliases: ['SCOOPSY POTATOES', 'SCOOPSY POTATO', 'SCOOPSY POTA...', 'SCOOPSY', 'RYAN MURPHY'] },
    ],
  },
];

const EAGLE_CREST_HOLES = [
  { number: 10, par: 5, strokeIndex: 7, yards: 494 },
  { number: 11, par: 4, strokeIndex: 15, yards: 362 },
  { number: 12, par: 4, strokeIndex: 9, yards: 406 },
  { number: 13, par: 4, strokeIndex: 3, yards: 384 },
  { number: 14, par: 3, strokeIndex: 17, yards: 198 },
  { number: 15, par: 4, strokeIndex: 5, yards: 412 },
  { number: 16, par: 5, strokeIndex: 1, yards: 488 },
  { number: 17, par: 3, strokeIndex: 11, yards: 162 },
  { number: 18, par: 4, strokeIndex: 13, yards: 340 },
];

const INITIAL_SCHEDULE = [
  {
    weekNumber: 1,
    playDate: '12/3/2026',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'Trump National Doral - Blue Monster',
    nineLabel: 'Back 9',
    teeName: 'Blue',
    ctpHole: 15,
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 10, par: 4, strokeIndex: 8, yards: 400 },
      { number: 11, par: 4, strokeIndex: 12, yards: 400 },
      { number: 12, par: 5, strokeIndex: 4, yards: 525 },
      { number: 13, par: 3, strokeIndex: 16, yards: 175 },
      { number: 14, par: 4, strokeIndex: 2, yards: 435 },
      { number: 15, par: 3, strokeIndex: 14, yards: 170 },
      { number: 16, par: 3, strokeIndex: 18, yards: 165 },
      { number: 17, par: 4, strokeIndex: 10, yards: 410 },
      { number: 18, par: 5, strokeIndex: 6, yards: 540 },
    ],
  },
  {
    weekNumber: 2,
    playDate: '12/11/2026',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'The Summit Club',
    nineLabel: 'Back 9',
    teeName: 'Three',
    ctpHole: 16,
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 10, par: 4, strokeIndex: 8, yards: 400 },
      { number: 11, par: 4, strokeIndex: 12, yards: 400 },
      { number: 12, par: 5, strokeIndex: 4, yards: 525 },
      { number: 13, par: 3, strokeIndex: 16, yards: 175 },
      { number: 14, par: 4, strokeIndex: 2, yards: 435 },
      { number: 15, par: 3, strokeIndex: 14, yards: 170 },
      { number: 16, par: 3, strokeIndex: 18, yards: 165 },
      { number: 17, par: 4, strokeIndex: 10, yards: 410 },
      { number: 18, par: 5, strokeIndex: 6, yards: 540 },
    ],
  },
  {
    weekNumber: 3,
    playDate: '12/10/2026',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'Valhalla Golf Club',
    nineLabel: 'Back 9',
    teeName: 'Green',
    ctpHole: 14,
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 10, par: 5, strokeIndex: 6, yards: 525 },
      { number: 11, par: 3, strokeIndex: 16, yards: 175 },
      { number: 12, par: 4, strokeIndex: 2, yards: 435 },
      { number: 13, par: 4, strokeIndex: 14, yards: 400 },
      { number: 14, par: 3, strokeIndex: 18, yards: 165 },
      { number: 15, par: 4, strokeIndex: 10, yards: 410 },
      { number: 16, par: 4, strokeIndex: 4, yards: 425 },
      { number: 17, par: 4, strokeIndex: 8, yards: 410 },
      { number: 18, par: 5, strokeIndex: 12, yards: 540 },
    ],
  },
  {
    weekNumber: 4,
    playDate: '12/27/2026',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'Crans-sur-Sierre Golf Club: Severiano Ballesteros course',
    nineLabel: '18 Holes',
    teeName: 'Yellow',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 5,
    playDate: '1/4/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'St Clair Championship Course',
    nineLabel: '18 Holes',
    teeName: 'III',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 6,
    playDate: '1/12/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'Royal Troon',
    nineLabel: '18 Holes',
    teeName: 'Yellow',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 7,
    playDate: '1/20/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Easy',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'REGULAR',
    courseName: 'Oswego Lake CC',
    nineLabel: '18 Holes',
    teeName: 'White',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 8,
    playDate: '1/28/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Medium',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'PLAYOFF_QF',
    courseName: 'Crystal Pines',
    nineLabel: '18 Holes',
    teeName: 'Member',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 9,
    playDate: '2/5/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Medium',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'PLAYOFF_SF',
    courseName: 'Suvarna Jakarta GC: Blue and Green',
    nineLabel: '18 Holes',
    teeName: 'White',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
    ],
  },
  {
    weekNumber: 10,
    playDate: '2/13/2027',
    dayOfWeek: 'Thursday',
    pinLocation: 'Medium',
    wind: 'No Wind',
    gimmieDistance: '8 Feet',
    fairwayFirmness: 'Hard',
    greenFirmness: 'Medium',
    greenStimp: '9',
    stage: 'PLAYOFF_FINAL',
    courseName: 'HLGC Hittfeld',
    nineLabel: '18 Holes',
    teeName: 'Men',
    ctpHole: '',
    ctpPlayerId: '',
    ctpDistance: '',
    holes: [
      { number: 1, par: 4, strokeIndex: 7, yards: 400 },
      { number: 2, par: 4, strokeIndex: 11, yards: 400 },
      { number: 3, par: 4, strokeIndex: 13, yards: 400 },
      { number: 4, par: 3, strokeIndex: 15, yards: 175 },
      { number: 5, par: 5, strokeIndex: 3, yards: 520 },
      { number: 6, par: 4, strokeIndex: 1, yards: 430 },
      { number: 7, par: 3, strokeIndex: 17, yards: 165 },
      { number: 8, par: 4, strokeIndex: 5, yards: 410 },
      { number: 9, par: 5, strokeIndex: 9, yards: 530 },
      { number: 10, par: 4, strokeIndex: 8, yards: 400 },
      { number: 11, par: 4, strokeIndex: 12, yards: 400 },
      { number: 12, par: 5, strokeIndex: 4, yards: 525 },
      { number: 13, par: 3, strokeIndex: 16, yards: 175 },
      { number: 14, par: 4, strokeIndex: 2, yards: 435 },
      { number: 15, par: 4, strokeIndex: 14, yards: 405 },
      { number: 16, par: 3, strokeIndex: 18, yards: 165 },
      { number: 17, par: 4, strokeIndex: 10, yards: 410 },
      { number: 18, par: 5, strokeIndex: 6, yards: 540 },
    ],
  },
];

// ============================================================================
// CUSTOM LEAGUE RULES & ASYNC BEST-BALL ENGINE
// ============================================================================

function evaluatePlayerRoundWithRules(roundDoc, scheduleHoles, priorWins = 0, options = {}) {
  const holes = scheduleHoles || roundDoc.holes || EAGLE_CREST_HOLES;
  const grossArr = roundDoc.grossScores || [];
  const whiteArr = roundDoc.whiteDots || [];
  const redArr = roundDoc.redDots || [];
  const overriddenArr = roundDoc.overriddenHoles || [];
  const isNewJoinerLocked = Boolean(options.isNewJoinerLocked || roundDoc.isNewJoinerLocked);
  const mulligans = Math.max(0, Number(roundDoc.mulligans) || 0);
  const mulliganPenaltyStrokes = 0;

  const holeDetails = holes.map((hole, idx) => {
    const par = Number(hole.par) || 4;
    const strokeIndex = Number(hole.strokeIndex ?? hole.hcp) || 9;
    const gross = Number(grossArr[idx]) || par;
    const rawWhite = Math.max(0, Number(whiteArr[idx]) || 0);
    const rawRed = Boolean(redArr[idx]);

    const trackmanDelta = rawRed ? 1 : -rawWhite;
    const trackmanNet = gross + trackmanDelta;

    let prePenaltyStroke = 0;
    let statusReason = 'NONE';

    if (isNewJoinerLocked) {
      prePenaltyStroke = 0;
      statusReason = 'NEW_JOINER_LOCKED';
    } else if (rawRed) {
      prePenaltyStroke = 0;
      statusReason = 'RED_IGNORED';
    } else if (rawWhite > 0) {
      if (par === 3) {
        prePenaltyStroke = 0;
        statusReason = 'PAR3_VOID';
      } else if (par === 5) {
        prePenaltyStroke = Math.min(2, rawWhite);
        statusReason = rawWhite > 2 ? 'CAPPED_MAX2' : rawWhite === 2 ? 'ACTIVE_2' : 'ACTIVE_1';
      } else {
        prePenaltyStroke = Math.min(1, rawWhite);
        statusReason = rawWhite >= 2 ? 'CAPPED_MAX1' : 'ACTIVE_1';
      }
    }

    return {
      holeIndex: idx,
      holeNumber: hole.number,
      par,
      strokeIndex,
      yards: hole.yards || 0,
      gross,
      rawWhite,
      rawRed,
      trackmanNet,
      prePenaltyStroke,
      finalStroke: prePenaltyStroke,
      statusReason,
      winnerPenaltyStripped: false,
      isOverridden: Boolean(overriddenArr[idx]),
    };
  });

  const effectivePenalty = Math.max(0, Number(priorWins) || 0);
  const strippedHoles = [];

  if (effectivePenalty > 0 && !isNewJoinerLocked) {
    let remainingToStrip = effectivePenalty;
    while (remainingToStrip > 0) {
      const candidates = holeDetails
        .filter((h) => h.finalStroke > 0)
        .sort((a, b) => b.strokeIndex - a.strokeIndex || b.holeIndex - a.holeIndex);
      if (candidates.length === 0) break;
      const targetIdx = candidates[0].holeIndex;
      holeDetails[targetIdx].finalStroke -= 1;
      holeDetails[targetIdx].winnerPenaltyStripped = true;
      strippedHoles.push({
        holeNumber: holeDetails[targetIdx].holeNumber,
        strokeIndex: holeDetails[targetIdx].strokeIndex,
      });
      remainingToStrip -= 1;
    }
  }

  let totalGross = 0;
  let totalTrackmanNet = 0;
  let totalLeagueNet = 0;
  let totalPar = 0;
  let totalValidStrokes = 0;
  let voidedPar3Dots = 0;
  let cappedExtraDots = 0;
  let ignoredRedDots = 0;

  const computedHoles = holeDetails.map((h) => {
    const leagueNet = h.gross - h.finalStroke;
    const leagueToPar = leagueNet - h.par;

    totalGross += h.gross;
    totalTrackmanNet += h.trackmanNet;
    totalLeagueNet += leagueNet;
    totalPar += h.par;
    totalValidStrokes += h.finalStroke;

    if (h.statusReason === 'PAR3_VOID') voidedPar3Dots += h.rawWhite;
    if (h.statusReason === 'CAPPED_MAX1') cappedExtraDots += h.rawWhite - 1;
    if (h.statusReason === 'CAPPED_MAX2') cappedExtraDots += h.rawWhite - 2;
    if (h.statusReason === 'RED_IGNORED') ignoredRedDots += 1;

    return {
      ...h,
      leagueNet,
      leagueToPar,
    };
  });

  const finalTotalGross = totalGross + mulliganPenaltyStrokes;
  const finalTotalLeagueNet = totalLeagueNet + mulliganPenaltyStrokes;

  return {
    roundId: roundDoc.id,
    playerId: roundDoc.playerId,
    teamId: roundDoc.teamId,
    screenName: roundDoc.screenName,
    playerName: roundDoc.playerName || roundDoc.screenName,
    trackmanHcp: roundDoc.trackmanHcp || '',
    uploadedAt: roundDoc.uploadedAt || 0,
    isNewJoinerLocked,
    hasOverrides: overriddenArr.some(Boolean),
    mulligans,
    mulliganPenaltyStrokes,
    priorWinsApplied: effectivePenalty,
    holes: computedHoles,
    totalGross: finalTotalGross,
    totalTrackmanNet,
    totalLeagueNet: finalTotalLeagueNet,
    totalPar,
    leagueToPar: finalTotalLeagueNet - totalPar,
    trackmanToPar: totalTrackmanNet - totalPar,
    totalValidStrokes,
    voidedPar3Dots,
    cappedExtraDots,
    ignoredRedDots,
    strippedHoles,
  };
}

function compareTeamRoundTiebreak(teamRowA, teamRowB) {
  if (!teamRowA?.holes?.length || !teamRowB?.holes?.length) return 0;
  const holesA = [...teamRowA.holes].sort((a, b) => a.strokeIndex - b.strokeIndex);
  const holesB = [...teamRowB.holes].sort((a, b) => a.strokeIndex - b.strokeIndex);
  const len = Math.min(holesA.length, holesB.length);
  for (let i = 0; i < len; i++) {
    const diff = holesA[i].bestLeagueNet - holesB[i].bestLeagueNet;
    if (diff !== 0) return diff;
  }
  return 0;
}

function evaluateFinalIndividualRound(roundDoc, scheduleHoles, isNewJoinerLocked = false) {
  const holes = (scheduleHoles || EAGLE_CREST_HOLES).slice(0, 9);
  const grossArr = roundDoc.grossScores || [];
  const whiteArr = roundDoc.whiteDots || [];
  const redArr = roundDoc.redDots || [];
  const mulligans = Math.max(0, Number(roundDoc.mulligans) || 0);
  const mulliganPenaltyStrokes = 0;

  let totalGross = 0;
  let totalNet = 0;
  let totalPar = 0;
  holes.forEach((hole, idx) => {
    const par = Number(hole.par) || 4;
    const gross = Number(grossArr[idx]) || par;
    const rawWhite = Math.max(0, Number(whiteArr[idx]) || 0);
    const rawRed = Boolean(redArr[idx]);
    // Final Individuals: no strokes on Par 3s, plus handicaps don't lose strokes, full strokes on Par 4/5
    const stroke = isNewJoinerLocked || rawRed || par === 3 ? 0 : rawWhite;
    totalGross += gross;
    totalNet += gross - stroke;
    totalPar += par;
  });

  const finalGross = totalGross + mulliganPenaltyStrokes;
  const finalNet = totalNet + mulliganPenaltyStrokes;
  return {
    totalGross: finalGross,
    totalNet: finalNet,
    totalPar,
    netToPar: finalNet - totalPar,
  };
}

function computeFullLeagueState(teams, schedule, allPlayerRounds, playoffOverrides = {}) {
  const roundsByWeekAndPlayer = {};
  const guestRoundsByWeek = {};

  allPlayerRounds.forEach((rd) => {
    const wk = Number(rd.weekNumber);
    if (!wk) return;
    if (rd.isGuest || !rd.playerId || rd.playerId.startsWith('guest_')) {
      if (!guestRoundsByWeek[wk]) guestRoundsByWeek[wk] = [];
      guestRoundsByWeek[wk].push(rd);
    } else {
      if (!roundsByWeekAndPlayer[wk]) roundsByWeekAndPlayer[wk] = {};
      roundsByWeekAndPlayer[wk][rd.playerId] = rd;
    }
  });

  const runningPriorWins = {};
  const wonWeeksByTeam = {};
  teams.forEach((t) => {
    runningPriorWins[t.id] = Math.max(0, Number(t.manualPriorWins) || 0);
    wonWeeksByTeam[t.id] = [];
  });

  const evaluatedWeeks = {};
  const sortedSchedule = [...schedule].sort((a, b) => a.weekNumber - b.weekNumber);

  sortedSchedule.forEach((wkCfg) => {
    const wk = wkCfg.weekNumber;
    const weekPlayerMap = roundsByWeekAndPlayer[wk] || {};
    const teamResults = [];
    const individualLeaderboard = [];

    teams.forEach((team) => {
      const priorWinsForThisRound = runningPriorWins[team.id] || 0;
      const [p1Meta, p2Meta] = team.players;

      const rawP1 = p1Meta ? weekPlayerMap[p1Meta.id] : null;
      const rawP2 = p2Meta ? weekPlayerMap[p2Meta.id] : null;

      const evalP1 = rawP1
        ? evaluatePlayerRoundWithRules(
            { ...rawP1, playerName: p1Meta.name },
            wkCfg.holes,
            priorWinsForThisRound,
            { isNewJoinerLocked: Boolean(rawP1.isNewJoinerLocked) }
          )
        : null;

      const evalP2 = rawP2
        ? evaluatePlayerRoundWithRules(
            { ...rawP2, playerName: p2Meta.name },
            wkCfg.holes,
            priorWinsForThisRound,
            { isNewJoinerLocked: Boolean(rawP2.isNewJoinerLocked) }
          )
        : null;

      if (evalP1) {
        individualLeaderboard.push({ ...evalP1, teamName: team.name, officialHcp: p1Meta.hcp });
      }
      if (evalP2) {
        individualLeaderboard.push({ ...evalP2, teamName: team.name, officialHcp: p2Meta.hcp });
      }

      if (evalP1 && evalP2) {
        let bestBallNetTotal = 0;
        let trackmanBestBallTotal = 0;
        let totalPar = 0;

        const combinedHoles = wkCfg.holes.map((hole, idx) => {
          const h1 = evalP1.holes[idx];
          const h2 = evalP2.holes[idx];
          const bestLeagueNet = Math.min(h1.leagueNet, h2.leagueNet);
          const bestTrackmanNet = Math.min(h1.trackmanNet, h2.trackmanNet);

          let carrier = 'TIE';
          if (h1.leagueNet < h2.leagueNet) carrier = 'P1';
          else if (h2.leagueNet < h1.leagueNet) carrier = 'P2';

          bestBallNetTotal += bestLeagueNet;
          trackmanBestBallTotal += bestTrackmanNet;
          totalPar += hole.par;

          return {
            holeNumber: hole.number,
            par: hole.par,
            strokeIndex: hole.strokeIndex,
            bestLeagueNet,
            bestLeagueToPar: bestLeagueNet - hole.par,
            bestTrackmanNet,
            carrier,
            p1: h1,
            p2: h2,
          };
        });

        teamResults.push({
          teamId: team.id,
          teamName: team.name,
          status: 'COMPLETE',
          playersUploadedCount: 2,
          priorWinsApplied: priorWinsForThisRound,
          p1Meta,
          p2Meta,
          p1Eval: evalP1,
          p2Eval: evalP2,
          holes: combinedHoles,
          totalPar,
          bestBallNet: bestBallNetTotal,
          bestBallToPar: bestBallNetTotal - totalPar,
          trackmanBestBallNet: trackmanBestBallTotal,
          trackmanBestBallToPar: trackmanBestBallTotal - totalPar,
        });
      } else if (evalP1 || evalP2) {
        const activeEval = evalP1 || evalP2;
        const missingPartner = evalP1 ? p2Meta : p1Meta;
        teamResults.push({
          teamId: team.id,
          teamName: team.name,
          status: 'PARTIAL',
          playersUploadedCount: 1,
          priorWinsApplied: priorWinsForThisRound,
          p1Meta,
          p2Meta,
          p1Eval: evalP1,
          p2Eval: evalP2,
          activeEval,
          missingPartner,
          holes: [],
          totalPar: wkCfg.holes.reduce((s, h) => s + h.par, 0),
          bestBallNet: null,
          bestBallToPar: null,
        });
      } else {
        teamResults.push({
          teamId: team.id,
          teamName: team.name,
          status: 'NOT_STARTED',
          playersUploadedCount: 0,
          priorWinsApplied: priorWinsForThisRound,
          p1Meta,
          p2Meta,
          p1Eval: null,
          p2Eval: null,
          holes: [],
          totalPar: wkCfg.holes.reduce((s, h) => s + h.par, 0),
          bestBallNet: null,
          bestBallToPar: null,
        });
      }
    });

    const completedTeams = teamResults
      .filter((tr) => tr.status === 'COMPLETE')
      .sort(
        (a, b) =>
          a.bestBallToPar - b.bestBallToPar ||
          compareTeamRoundTiebreak(a, b) ||
          a.bestBallNet - b.bestBallNet
      );

    individualLeaderboard.sort((a, b) => a.leagueToPar - b.leagueToPar || a.totalGross - b.totalGross);

    let winningTeamIds = [];
    if (completedTeams.length >= 4 && wkCfg.stage === 'REGULAR') {
      const topTeam = completedTeams[0];
      winningTeamIds = completedTeams
        .filter(
          (ct) =>
            ct.bestBallToPar === topTeam.bestBallToPar &&
            compareTeamRoundTiebreak(ct, topTeam) === 0
        )
        .map((ct) => ct.teamId);

      winningTeamIds.forEach((winId) => {
        wonWeeksByTeam[winId].push(wk);
      });
    }

    let winningIndividualPlayerIds = [];
    if (individualLeaderboard.length >= 4) {
      const bestIndToPar = individualLeaderboard[0].leagueToPar;
      winningIndividualPlayerIds = individualLeaderboard
        .filter((pl) => pl.leagueToPar === bestIndToPar)
        .map((pl) => pl.playerId);
    }

    evaluatedWeeks[wk] = {
      config: wkCfg,
      teamResults,
      completedTeams,
      partialTeams: teamResults.filter((tr) => tr.status === 'PARTIAL'),
      pendingTeams: teamResults.filter((tr) => tr.status === 'NOT_STARTED'),
      individualLeaderboard,
      winningTeamIds,
      winningIndividualPlayerIds,
      guestRounds: guestRoundsByWeek[wk] || [],
    };
  });

  const standings = teams.map((team) => {
    let regularRoundsCompleted = 0;
    let cumulativeToPar = 0;
    let cumulativeNetStrokes = 0;
    const weeklyToPar = {};
    const weeklyPartialInfo = {};
    let teamWinDollars = 0;
    let indWinDollars = 0;
    let ctpDollars = 0;

    for (let w = 1; w <= 7; w++) {
      const wkData = evaluatedWeeks[w];
      if (!wkData) continue;

      const tRes = wkData.teamResults.find((r) => r.teamId === team.id);
      if (tRes && tRes.status === 'COMPLETE') {
        weeklyToPar[w] = tRes.bestBallToPar;
        regularRoundsCompleted += 1;
        cumulativeToPar += tRes.bestBallToPar;
        cumulativeNetStrokes += tRes.bestBallNet;
      } else if (tRes && tRes.status === 'PARTIAL') {
        weeklyToPar[w] = 'PARTIAL';
        weeklyPartialInfo[w] = {
          toPar: tRes.activeEval?.leagueToPar ?? 0,
          playerName: tRes.activeEval?.playerName || '',
          missingPartner: tRes.missingPartner?.name || 'partner',
        };
      }

      if (wkData.winningTeamIds.includes(team.id)) {
        teamWinDollars += Math.round(140 / wkData.winningTeamIds.length);
      }

      team.players.forEach((pl) => {
        if (wkData.config.ctpPlayerId === pl.id) {
          ctpDollars += 60;
        }
      });
    }

    return {
      teamId: team.id,
      teamName: team.name,
      players: team.players,
      regularRoundsCompleted,
      cumulativeToPar,
      cumulativeNetStrokes,
      weeklyToPar,
      weeklyPartialInfo,
      activePriorWins: runningPriorWins[team.id] || 0,
      wonWeeks: wonWeeksByTeam[team.id] || [],
      teamWinDollars,
      indWinDollars,
      ctpDollars,
      totalDollars: teamWinDollars + indWinDollars + ctpDollars,
    };
  });

  const getPartialSummary = (row) => {
    const partials = Object.values(row.weeklyPartialInfo || {});
    if (partials.length === 0) return { count: 0, toPar: 9999 };
    return {
      count: partials.length,
      toPar: partials.reduce((sum, p) => sum + (Number(p?.toPar) || 0), 0),
    };
  };

  const finalRegEval = evaluatedWeeks[7];
  standings.sort((a, b) => {
    const aHasComp = a.regularRoundsCompleted > 0;
    const bHasComp = b.regularRoundsCompleted > 0;
    if (aHasComp && !bHasComp) return -1;
    if (!aHasComp && bHasComp) return 1;

    if (!aHasComp && !bHasComp) {
      const pA = getPartialSummary(a);
      const pB = getPartialSummary(b);
      if (pA.count > 0 && pB.count === 0) return -1;
      if (pA.count === 0 && pB.count > 0) return 1;
      if (pA.count > 0 && pB.count > 0) {
        return pA.toPar - pB.toPar || pB.count - pA.count;
      }
      return a.teamName.localeCompare(b.teamName);
    }

    if (a.cumulativeToPar !== b.cumulativeToPar) {
      return a.cumulativeToPar - b.cumulativeToPar;
    }
    if (finalRegEval) {
      const rA = finalRegEval.completedTeams.find((c) => c.teamId === a.teamId);
      const rB = finalRegEval.completedTeams.find((c) => c.teamId === b.teamId);
      if (rA && rB) {
        const tb = compareTeamRoundTiebreak(rA, rB);
        if (tb !== 0) return tb;
      }
    }
    return b.regularRoundsCompleted - a.regularRoundsCompleted;
  });

  const top8Seeds = standings.slice(0, 8);
  const resolveMatchWinner = (matchKey, weekNum, teamA, teamB) => {
    const wkEval = evaluatedWeeks[weekNum];
    const rA = wkEval && teamA ? wkEval.completedTeams.find((c) => c.teamId === teamA.teamId) : null;
    const rB = wkEval && teamB ? wkEval.completedTeams.find((c) => c.teamId === teamB.teamId) : null;
    const scoreA = rA ? { toPar: rA.bestBallToPar, net: rA.bestBallNet } : null;
    const scoreB = rB ? { toPar: rB.bestBallToPar, net: rB.bestBallNet } : null;

    if (playoffOverrides[matchKey]) {
      return { winnerId: playoffOverrides[matchKey], isTied: false, scoreA, scoreB };
    }
    if (rA && rB) {
      if (rA.bestBallToPar === rB.bestBallToPar) {
        return { winnerId: null, isTied: true, scoreA, scoreB };
      }
      return {
        winnerId: rA.bestBallToPar < rB.bestBallToPar ? teamA.teamId : teamB.teamId,
        isTied: false,
        scoreA,
        scoreB,
      };
    }
    return { winnerId: null, isTied: false, scoreA, scoreB };
  };

  const qfMatches = [
    { id: 'qf1', bay: 'Bay 2', label: '#1 vs #8', seedA: 1, seedB: 8, teamA: top8Seeds[0], teamB: top8Seeds[7] },
    { id: 'qf2', bay: 'Bay 3', label: '#4 vs #5', seedA: 4, seedB: 5, teamA: top8Seeds[3], teamB: top8Seeds[4] },
    { id: 'qf3', bay: 'Bay 4', label: '#2 vs #7', seedA: 2, seedB: 7, teamA: top8Seeds[1], teamB: top8Seeds[6] },
    { id: 'qf4', bay: 'Bay 5', label: '#3 vs #6', seedA: 3, seedB: 6, teamA: top8Seeds[2], teamB: top8Seeds[5] },
  ].map((m) => {
    const res = resolveMatchWinner(m.id, 8, m.teamA, m.teamB);
    const winner = res.winnerId === m.teamA?.teamId ? m.teamA : res.winnerId === m.teamB?.teamId ? m.teamB : null;
    return { ...m, winner, isTied: res.isTied, scoreA: res.scoreA, scoreB: res.scoreB };
  });

  const sfMatches = [
    { id: 'sf1', bay: 'Bay 2', label: 'Semifinal 1', teamA: qfMatches[0].winner, teamB: qfMatches[1].winner },
    { id: 'sf2', bay: 'Bay 3', label: 'Semifinal 2', teamA: qfMatches[2].winner, teamB: qfMatches[3].winner },
  ].map((m) => {
    const res = resolveMatchWinner(m.id, 9, m.teamA, m.teamB);
    const winner = res.winnerId === m.teamA?.teamId ? m.teamA : res.winnerId === m.teamB?.teamId ? m.teamB : null;
    const loser =
      winner && m.teamA && m.teamB
        ? winner.teamId === m.teamA.teamId
          ? m.teamB
          : m.teamA
        : null;
    return { ...m, winner, loser, isTied: res.isTied, scoreA: res.scoreA, scoreB: res.scoreB };
  });

  const champMatch = (() => {
    const teamA = sfMatches[0].winner;
    const teamB = sfMatches[1].winner;
    const res = resolveMatchWinner('champ', 10, teamA, teamB);
    const winner = res.winnerId === teamA?.teamId ? teamA : res.winnerId === teamB?.teamId ? teamB : null;
    return { id: 'champ', bay: 'Bay 2 — Championship (18H)', teamA, teamB, winner, isTied: res.isTied, scoreA: res.scoreA, scoreB: res.scoreB };
  })();

  const thirdPlaceMatch = (() => {
    const teamA = sfMatches[0].loser;
    const teamB = sfMatches[1].loser;
    const res = resolveMatchWinner('third', 10, teamA, teamB);
    const winner = res.winnerId === teamA?.teamId ? teamA : res.winnerId === teamB?.teamId ? teamB : null;
    return { id: 'third', bay: 'Bay 3 — 3rd Place (18H)', teamA, teamB, winner, isTied: res.isTied, scoreA: res.scoreA, scoreB: res.scoreB };
  })();

  return {
    evaluatedWeeks,
    standings,
    playoffs: {
      top8Seeds,
      qfMatches,
      sfMatches,
      champMatch,
      thirdPlaceMatch,
    },
  };
}

// ============================================================================
// DETERMINISTIC SEED GENERATOR
// ============================================================================

function generateInitialSeedRounds(teams, schedule) {
  const docs = [];
  const baseTimestamp = Date.now() - 86400000 * 21;

  const generatePlayerArrays = (hcpStr, holes, weekSeed, playerSeed, boostBirdies = false) => {
    const isPlus = String(hcpStr).trim().startsWith('+');
    const numericHcp = parseFloat(String(hcpStr).replace('+', '')) || 0;
    const nineHoleDots = isPlus ? 0 : Math.round(numericHcp / 2);

    const whiteDots = Array(9).fill(0);
    const redDots = Array(9).fill(false);

    if (isPlus) {
      let easiestIdx = 0;
      holes.forEach((h, i) => {
        if (h.strokeIndex > holes[easiestIdx].strokeIndex) easiestIdx = i;
      });
      redDots[easiestIdx] = true;
    } else if (nineHoleDots > 0) {
      const byHardest = holes
        .map((h, i) => ({ si: h.strokeIndex, i }))
        .sort((a, b) => a.si - b.si);
      for (let d = 0; d < nineHoleDots; d++) {
        const slot = byHardest[d % 9].i;
        whiteDots[slot] += 1;
      }
    }

    const grossScores = holes.map((h, hIdx) => {
      const hash = (weekSeed * 19 + playerSeed * 11 + hIdx * 7) % 10;
      if (isPlus) {
        const offset = hash <= 2 ? -1 : hash <= 7 ? 0 : 1;
        return Math.max(2, h.par + offset);
      }
      const skillOffset = numericHcp >= 18 ? 2 : numericHcp >= 10 ? 1 : 0;
      const variance = hash <= 1 ? -1 : hash <= 5 ? 0 : hash <= 8 ? 1 : 2;
      const raw = h.par + Math.max(-1, Math.min(3, skillOffset + variance - (boostBirdies && hIdx % 3 === 0 ? 1 : 0)));
      return Math.max(2, raw);
    });

    return { grossScores, whiteDots, redDots };
  };

  const targetWinners = { 1: 't6', 2: 't5', 3: 't4' };
  [1, 2, 3].forEach((wkNum) => {
    const wkCfg = schedule.find((s) => s.weekNumber === wkNum);
    teams.forEach((team, tIdx) => {
      const isFavored = targetWinners[wkNum] === team.id;
      team.players.forEach((pl, pIdx) => {
        const { grossScores, whiteDots, redDots } = generatePlayerArrays(
          pl.hcp,
          wkCfg.holes,
          wkNum,
          tIdx * 2 + pIdx,
          isFavored
        );
        docs.push({
          id: `w${wkNum}_${pl.id}`,
          weekNumber: wkNum,
          playerId: pl.id,
          teamId: team.id,
          playerName: pl.name,
          screenName: pl.aliases[0] || pl.name.toUpperCase(),
          trackmanHcp: `HCP ${pl.hcp}`,
          courseName: wkCfg.courseName,
          holes: wkCfg.holes,
          grossScores,
          whiteDots,
          redDots,
          isGuest: false,
          uploadedAt: baseTimestamp + wkNum * 604800000 + tIdx * 600000 + pIdx * 2000,
          sourceLabel: `Week ${wkNum} Upload`,
        });
      });
    });
  });

  const wk4Cfg = schedule.find((s) => s.weekNumber === 4);
  const wk4CompleteIds = ['t4', 't5', 't6', 't7', 't11', 't12'];
  teams.forEach((team, tIdx) => {
    if (wk4CompleteIds.includes(team.id)) {
      team.players.forEach((pl, pIdx) => {
        const { grossScores, whiteDots, redDots } = generatePlayerArrays(
          pl.hcp,
          wk4Cfg.holes,
          4,
          tIdx * 2 + pIdx,
          false
        );
        docs.push({
          id: `w4_${pl.id}`,
          weekNumber: 4,
          playerId: pl.id,
          teamId: team.id,
          playerName: pl.name,
          screenName: pl.aliases[0],
          trackmanHcp: `HCP ${pl.hcp}`,
          courseName: wk4Cfg.courseName,
          holes: wk4Cfg.holes,
          grossScores,
          whiteDots,
          redDots,
          isGuest: false,
          uploadedAt: Date.now() - 7200000 + tIdx * 120000,
          sourceLabel: 'Week 4 Upload',
        });
      });
    }
  });

  // One partial split-round seeded for Stillson Strokes (John Suckow)
  const johnSuckow = teams[2].players[0];
  const johnArrays = generatePlayerArrays(johnSuckow.hcp, wk4Cfg.holes, 4, 99, true);
  docs.push({
    id: `w4_${johnSuckow.id}`,
    weekNumber: 4,
    playerId: johnSuckow.id,
    teamId: 't3',
    playerName: johnSuckow.name,
    screenName: 'J SUCKOW',
    trackmanHcp: 'HCP 6, Green',
    courseName: wk4Cfg.courseName,
    holes: wk4Cfg.holes,
    ...johnArrays,
    isGuest: false,
    uploadedAt: Date.now() - 5400000,
    sourceLabel: 'Week 4 Upload',
  });

  return docs;
}

// ============================================================================
// FORMATTING & MATCHING HELPERS
// ============================================================================

function formatToPar(diff, mode = 'standard') {
  if (diff === null || diff === undefined || Number.isNaN(diff)) return '—';
  if (mode === 'spreadsheet') {
    if (diff === 0) return '-';
    if (diff < 0) return `(${Math.abs(diff)})`;
    return `${diff}`;
  }
  if (diff === 0) return 'E';
  if (diff > 0) return `+${diff}`;
  return `${diff}`;
}

function normalizeHandle(str) {
  return String(str || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

function deterministicMatchPlayer(screenName, teams) {
  const norm = normalizeHandle(screenName);
  if (!norm) return null;

  for (const team of teams) {
    for (const pl of team.players) {
      const candidates = [pl.name, ...(pl.aliases || [])].map(normalizeHandle).filter(Boolean);
      for (const cand of candidates) {
        if (cand === norm || (norm.length >= 4 && (cand.includes(norm) || norm.includes(cand)))) {
          return { playerId: pl.id, teamId: team.id, playerName: pl.name, teamName: team.name };
        }
      }
    }
  }
  return null;
}

function preprocessScorecardImage(file) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.filter = 'contrast(1.12) brightness(1.02)';
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        const base64Data = dataUrl.split(',')[1];
        const durationMs = Math.max(12, Math.round(performance.now() - start));

        resolve({
          previewUrl: dataUrl,
          base64Data,
          mimeType: 'image/jpeg',
          durationMs,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ============================================================================
// TRACKMAN LIGHT-MODE SCORE SHAPES & DOTS
// ============================================================================

const LEAGUE_LOGO_SRC = 'data:image/jpeg;base64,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';

function SipOfSunshineSun({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <g stroke="#D9480F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M32 4c3 6-2 10 0 15" fill="#F59F00" />
        <path d="M46 8c-1 6-6 7-7 13" fill="#FF922B" />
        <path d="M56 20c-5 4-9 2-13 7" fill="#F59F00" />
        <path d="M59 35c-7 1-9-3-15 0" fill="#FF922B" />
        <path d="M53 49c-6-2-6-7-12-8" fill="#F59F00" />
        <path d="M40 58c-4-5-1-9-5-14" fill="#FF922B" />
        <path d="M24 58c1-6 6-7 5-13" fill="#F59F00" />
        <path d="M11 49c5-4 9-1 12-6" fill="#FF922B" />
        <path d="M5 35c7-1 9 3 15 0" fill="#F59F00" />
        <path d="M10 19c6 2 6 7 12 8" fill="#FF922B" />
        <path d="M20 8c4 5 1 9 5 14" fill="#F59F00" />
      </g>
      <circle cx="32" cy="32" r="11" fill="#FFD43B" stroke="#D9480F" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="6.5" fill="#FF922B" stroke="#D9480F" strokeWidth="1.6" />
    </svg>
  );
}

function CrossedClubsIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <line x1="10" y1="10" x2="36" y2="36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M34 34l5 2c2 1 1 4-2 4-3 0-5-2-3-6z" fill="currentColor" />
      <line x1="38" y1="10" x2="12" y2="36" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 34l-5 2c-2 1-1 4 2 4 3 0 5-2 3-6z" fill="currentColor" />
      <circle cx="15" cy="24" r="1.8" fill="#FF922B" />
      <circle cx="33" cy="24" r="1.8" fill="#FF922B" />
    </svg>
  );
}

function GolfScoreShape({ score, par, size = 'md' }) {
  const diff = score - par;
  const dim = size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-7 h-7 text-xs';
  const pad = size === 'sm' ? 'p-[1.5px]' : 'p-[2px]';

  if (diff <= -2) {
    return (
      <div className={`${dim} rounded-full border-2 border-emerald-600 ${pad} flex items-center justify-center bg-emerald-50`}>
        <div className="w-full h-full rounded-full border border-emerald-600 text-emerald-700 font-extrabold font-mono flex items-center justify-center leading-none">
          {score}
        </div>
      </div>
    );
  }
  if (diff === -1) {
    return (
      <div className={`${dim} rounded-full border-2 border-emerald-600 text-emerald-700 bg-emerald-50 font-bold font-mono flex items-center justify-center leading-none`}>
        {score}
      </div>
    );
  }
  if (diff === 0) {
    return (
      <div className={`${dim} text-[#1C232B] font-bold font-mono flex items-center justify-center leading-none`}>
        {score}
      </div>
    );
  }
  if (diff === 1) {
    return (
      <div className={`${dim} rounded-[3px] border border-slate-400 text-slate-700 font-semibold font-mono flex items-center justify-center bg-white leading-none`}>
        {score}
      </div>
    );
  }
  return (
    <div className={`${dim} rounded-[4px] border border-slate-400 ${pad} flex items-center justify-center bg-white`}>
      <div className="w-full h-full rounded-[2px] border border-slate-400 text-slate-700 font-semibold font-mono flex items-center justify-center leading-none">
        {score}
      </div>
    </div>
  );
}

function TrackmanDotBadge({ holeEval }) {
  const { rawWhite, rawRed, finalStroke, statusReason, winnerPenaltyStripped } = holeEval;

  if (!rawRed && rawWhite === 0) return <div className="h-3" />;

  if (rawRed) {
    return (
      <div className="flex items-center justify-end h-3">
        <span className="relative inline-flex items-center justify-center">
          <span className="w-2 h-2 rounded-full bg-red-600" />
          <span className="absolute w-3.5 h-[1.5px] bg-slate-900 -rotate-45" />
        </span>
      </div>
    );
  }

  const validCount = Math.max(0, Number(finalStroke) || 0);
  const dotsCount = Math.min(rawWhite, 3);
  return (
    <div className="flex items-center gap-0.5 justify-end h-3">
      {Array.from({ length: dotsCount }).map((_, dIdx) => {
        const struck =
          dIdx >= validCount || statusReason === 'PAR3_VOID' || statusReason === 'NEW_JOINER_LOCKED';
        return (
          <span key={dIdx} className="relative inline-flex items-center justify-center">
            <span
              className={`w-2 h-2 rounded-full ${
                struck ? 'bg-slate-300' : 'bg-[#1C232B]'
              }`}
            />
            {struck && (
              <span
                className={`absolute w-3.5 h-[1.5px] -rotate-45 ${
                  winnerPenaltyStripped && dIdx === validCount ? 'bg-amber-600' : 'bg-red-600'
                }`}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}

// ============================================================================
// COMMISSIONER-ONLY TECHNICAL BLUEPRINT STRINGS
// ============================================================================

const VERCEL_SCHEMA_SQL = `-- Neon Serverless Postgres Schema (Vercel Storage Integration)
CREATE TABLE teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  manual_prior_wins INT DEFAULT 0
);

CREATE TABLE players (
  id TEXT PRIMARY KEY,
  team_id TEXT REFERENCES teams(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  official_hcp TEXT NOT NULL,
  aliases TEXT[] DEFAULT '{}'
);

CREATE TABLE player_rounds (
  id TEXT PRIMARY KEY,
  week_number INT NOT NULL,
  player_id TEXT REFERENCES players(id) ON DELETE CASCADE,
  team_id TEXT REFERENCES teams(id) ON DELETE CASCADE,
  screen_name TEXT NOT NULL,
  trackman_hcp TEXT,
  gross_scores INT[] NOT NULL,
  white_dots INT[] NOT NULL,
  red_dots BOOLEAN[] NOT NULL,
  uploaded_at TIMESTAMPTZ DEFAULT NOW()
);`;

const VERCEL_ROUTE_TS = `// app/api/ingest/route.ts — Multi-Agent Vision + Flash-Lite Roster Sub-Agent
import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { neon } from '@neondatabase/serverless';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const sql = neon(process.env.DATABASE_URL!);

export async function POST(req: Request) {
  const { base64Image, mimeType, fallbackWeek } = await req.json();

  // Agent 1: Multimodal Vision Extraction (1-6 players per bay)
  const visionRes = await ai.models.generateContent({
    model: 'gemini-3.8-flash',
    contents: [
      { inlineData: { data: base64Image, mimeType } },
      { text: 'Extract courseName, holes (number, par, strokeIndex), and all player rows (screenName, trackmanHcp, grossScores[9], whiteDots[9], redDots[9]).' }
    ],
    config: { responseMimeType: 'application/json' }
  });
  const card = JSON.parse(visionRes.text!);

  // Agent 2: Flash-Lite Sub-Agent maps TrackMan handles to Roster
  const roster = await sql\`SELECT id, team_id, name, aliases FROM players\`;
  const matcherRes = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: JSON.stringify({ courseName: card.courseName, screenNames: card.players.map((p: any) => p.screenName), roster }),
    config: { responseMimeType: 'application/json' }
  });
  const matched = JSON.parse(matcherRes.text!);

  // Agent 3: Upsert each player hole-by-hole for async best-ball combination
  for (let i = 0; i < card.players.length; i++) {
    const raw = card.players[i];
    const m = matched.matches[i];
    if (!m || m.isGuest) continue;
    const docId = \`w\${matched.weekNumber || fallbackWeek}_\${m.playerId}\`;
    await sql\`
      INSERT INTO player_rounds (id, week_number, player_id, team_id, screen_name, trackman_hcp, gross_scores, white_dots, red_dots)
      VALUES (\${docId}, \${matched.weekNumber || fallbackWeek}, \${m.playerId}, \${m.teamId}, \${raw.screenName}, \${raw.trackmanHcp}, \${raw.grossScores}, \${raw.whiteDots}, \${raw.redDots})
      ON CONFLICT (id) DO UPDATE SET gross_scores = EXCLUDED.gross_scores, white_dots = EXCLUDED.white_dots, red_dots = EXCLUDED.red_dots;
    \`;
  }
  return NextResponse.json({ ok: true });
}`;

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Auth & Cloud State
  const [user, setUser] = useState(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState(true);

  // Multi-Season State
  const [seasonsMeta, setSeasonsMeta] = useState({
    activeSeasonId: 'season_2026',
    seasons: [{ id: 'season_2026', name: '2026 Season', status: 'ACTIVE', createdAt: 1767225600000 }],
  });
  const [viewingSeasonId, setViewingSeasonId] = useState('season_2026');
  const [localSeasonConfigs, setLocalSeasonConfigs] = useState({});

  // Synced League Data (for currently viewed season)
  const [teams, setTeams] = useState(INITIAL_TEAMS);
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [activeUploadWeek, setActiveUploadWeek] = useState(4);
  const [playoffOverrides, setPlayoffOverrides] = useState({});
  const [finalIndividualsPaidIds, setFinalIndividualsPaidIds] = useState([]);
  const [finalIndTieOrders, setFinalIndTieOrders] = useState({}); // { [playerId]: tiebreakOrderNumber }
  const [allSeasonRounds, setAllSeasonRounds] = useState(() =>
    !db
      ? generateInitialSeedRounds(INITIAL_TEAMS, INITIAL_SCHEDULE).map((r) => ({
          ...r,
          seasonId: 'season_2026',
        }))
      : []
  );
  const [commissionerPin, setCommissionerPin] = useState('password');

  const isViewingPastSeason = viewingSeasonId !== seasonsMeta.activeSeasonId;
  const viewingSeasonMeta =
    seasonsMeta.seasons.find((s) => s.id === viewingSeasonId) || seasonsMeta.seasons[0];
  const playerRounds = useMemo(
    () => allSeasonRounds.filter((r) => (r.seasonId || 'season_2026') === viewingSeasonId),
    [allSeasonRounds, viewingSeasonId]
  );
  const setPlayerRounds = (updater) => {
    setAllSeasonRounds((prev) => {
      const currentSeasonList = prev.filter(
        (r) => (r.seasonId || 'season_2026') === viewingSeasonId
      );
      const otherSeasonList = prev.filter(
        (r) => (r.seasonId || 'season_2026') !== viewingSeasonId
      );
      const nextSeasonList =
        typeof updater === 'function' ? updater(currentSeasonList) : updater;
      return [
        ...otherSeasonList,
        ...nextSeasonList.map((r) => ({ ...r, seasonId: r.seasonId || viewingSeasonId })),
      ];
    });
  };

  // Primary Navigation (4 Clean Tabs)
  const [activeTab, setActiveTab] = useState('standings'); // 'upload' | 'standings' | 'stats' | 'commissioner'
  const [statsScope, setStatsScope] = useState('regular'); // 'regular' | 'all'
  const [statsSearch, setStatsSearch] = useState('');
  const [statsSort, setStatsSort] = useState({ key: 'tniIndex', dir: 'desc' });
  const [selectedStatPlayerId, setSelectedStatPlayerId] = useState(null);
  const [showPastScheduleWeeks, setShowPastScheduleWeeks] = useState(false);

  // Combined Standings & Scores Interactive Drilldown State
  const [userSelectedWeekView, setUserSelectedWeekView] = useState(null);
  const [selectedTeamDetailId, setSelectedTeamDetailId] = useState(null);
  const scoreNotation = 'standard';

  // Upload State
  const [isIngesting, setIsIngesting] = useState(false);
  const [lastUploadSummary, setLastUploadSummary] = useState(null);
  const [uploadTargetPlayerId, setUploadTargetPlayerId] = useState('');
  const [uploadTargetWeek, setUploadTargetWeek] = useState('');
  const [pendingDuplicateUpload, setPendingDuplicateUpload] = useState(null);
  const [uploadResultModal, setUploadResultModal] = useState(null);
  const [toast, setToast] = useState(null);

  // Commissioner Password Gate & Admin Sub-Tabs
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [adminSubTab, setAdminSubTab] = useState('rounds'); // 'teams' | 'schedule' | 'rounds' | 'engine'
  const [editingScheduleWeek, setEditingScheduleWeek] = useState(1);
  const [portalImportText, setPortalImportText] = useState('');
  const [scheduleImportText, setScheduleImportText] = useState('');
  const [showScheduleHolesEditor, setShowScheduleHolesEditor] = useState(false);
  const [newSeasonModalOpen, setNewSeasonModalOpen] = useState(false);
  const [newSeasonDraft, setNewSeasonDraft] = useState({
    name: '2027 Season',
    carryOverTeams: true,
    applyWinnerPenalty: true,
  });
  const [newPinInput, setNewPinInput] = useState('');

  // Team & Mapping Editor State
  const [editingTeamDraft, setEditingTeamDraft] = useState(null);
  const [newTeamModalOpen, setNewTeamModalOpen] = useState(false);
  const [newTeamDraft, setNewTeamDraft] = useState({
    name: '',
    p1Name: '',
    p1Hcp: '10.0',
    p1Aliases: '',
    p2Name: '',
    p2Hcp: '12.0',
    p2Aliases: '',
  });

  // Round Glare Override & Reset Modals
  const [editingRoundModal, setEditingRoundModal] = useState(null);
  const [confirmResetModal, setConfirmResetModal] = useState(false);

  const fileInputRef = useRef(null);
  const seedingInProgressRef = useRef(false);
  const hasUserSelectedSeasonRef = useRef(false);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ==========================================================================
  // 1. FIREBASE AUTHENTICATION
  // ==========================================================================
  useEffect(() => {
    if (!auth) {
      setIsLoadingCloud(false);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // ==========================================================================
  // 2. FIRESTORE REAL-TIME LISTENERS & INITIAL SEED
  // ==========================================================================
  const seedDatabaseToDefaults = async () => {
    if (!db || !user || seedingInProgressRef.current) return;
    seedingInProgressRef.current = true;
    try {
      const batch = writeBatch(db);

      const existingRoundsSnap = await getDocs(
        collection(db, 'artifacts', appId, 'public', 'data', 'player_rounds')
      );
      existingRoundsSnap.forEach((d) => batch.delete(d.ref));

      const indexRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'league_config',
        'seasons_index'
      );
      batch.set(indexRef, {
        activeSeasonId: 'season_2026',
        seasons: [{ id: 'season_2026', name: '2026 Season', status: 'ACTIVE', createdAt: Date.now() }],
      });

      const configRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'league_config',
        'season_2026'
      );
      batch.set(configRef, {
        teams: INITIAL_TEAMS,
        schedule: INITIAL_SCHEDULE,
        playoffOverrides: {},
        commissionerPin: 'password',
        updatedAt: Date.now(),
      });

      const seedRounds = generateInitialSeedRounds(INITIAL_TEAMS, INITIAL_SCHEDULE);
      seedRounds.forEach((rd) => {
        const rdRef = doc(db, 'artifacts', appId, 'public', 'data', 'player_rounds', rd.id);
        batch.set(rdRef, { ...rd, seasonId: 'season_2026' });
      });

      await batch.commit();
    } catch (err) {
      console.error('Seed error:', err);
    } finally {
      seedingInProgressRef.current = false;
    }
  };

  useEffect(() => {
    if (!user || !db) return;

    const indexDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'league_config',
      'seasons_index'
    );
    const unsubIndex = onSnapshot(indexDocRef, async (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data.activeSeasonId && Array.isArray(data.seasons)) {
          setSeasonsMeta({
            activeSeasonId: data.activeSeasonId,
            seasons: data.seasons,
          });
          if (!hasUserSelectedSeasonRef.current) {
            setViewingSeasonId(data.activeSeasonId);
          }
        }
      }
    });

    const roundsColRef = collection(db, 'artifacts', appId, 'public', 'data', 'player_rounds');
    const unsubRounds = onSnapshot(
      roundsColRef,
      (snap) => {
        const list = [];
        snap.forEach((d) => {
          const data = d.data();
          list.push({ id: d.id, ...data, seasonId: data.seasonId || 'season_2026' });
        });
        setAllSeasonRounds(list);
      },
      (err) => {
        console.error('Rounds listener error:', err);
      }
    );

    return () => {
      unsubIndex();
      unsubRounds();
    };
  }, [user]);

  useEffect(() => {
    if (!user || !db) return;

    const configDocRef = doc(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'league_config',
      viewingSeasonId
    );

    const unsubConfig = onSnapshot(
      configDocRef,
      async (snap) => {
        if (!snap.exists()) {
          if (viewingSeasonId === 'season_2026') {
            await seedDatabaseToDefaults();
          }
        } else {
          const data = snap.data();
          if (data.teams) setTeams(data.teams);
          if (data.schedule) setSchedule(data.schedule);
          setPlayoffOverrides(data.playoffOverrides || {});
          setFinalIndividualsPaidIds(data.finalIndividualsPaidIds || []);
          setFinalIndTieOrders(data.finalIndTieOrders || {});
          if (data.commissionerPin && data.commissionerPin !== '2026') setCommissionerPin(data.commissionerPin);
        }
        setIsLoadingCloud(false);
      },
      (err) => {
        console.error('Config listener error:', err);
        setIsLoadingCloud(false);
      }
    );

    return () => unsubConfig();
  }, [user, viewingSeasonId]);

  // ==========================================================================
  // 3. COMPUTED REAL-TIME LEAGUE ENGINE STATE
  // ==========================================================================
  const leagueState = useMemo(() => {
    return computeFullLeagueState(teams, schedule, playerRounds, playoffOverrides);
  }, [teams, schedule, playerRounds, playoffOverrides]);

  const defaultCurrentWeek = useMemo(() => {
    const weeksWithRounds = playerRounds
      .map((r) => Number(r.weekNumber))
      .filter((w) => Number.isFinite(w) && w >= 1);
    if (weeksWithRounds.length > 0) {
      return Math.max(...weeksWithRounds);
    }
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const parsePlayDate = (str) => {
      if (!str) return null;
      const parts = String(str).trim().split('/');
      if (parts.length !== 3) return null;
      const m = Number(parts[0]);
      const d = Number(parts[1]);
      const y = Number(parts[2]);
      return m && d && y ? new Date(y, m - 1, d) : null;
    };
    const sorted = [...schedule].sort((a, b) => a.weekNumber - b.weekNumber);
    const nextWk = sorted.find((wk) => {
      const dt = parsePlayDate(wk.playDate);
      return !dt || dt >= todayStart;
    });
    return nextWk?.weekNumber || 1;
  }, [playerRounds, schedule]);

  const selectedWeekView = userSelectedWeekView ?? defaultCurrentWeek;
  const setSelectedWeekView = (w) => setUserSelectedWeekView(w);

  const currentWeekEval =
    leagueState.evaluatedWeeks[selectedWeekView] ||
    leagueState.evaluatedWeeks[defaultCurrentWeek] ||
    leagueState.evaluatedWeeks[1];

  // ==========================================================================
  // 4. GEMINI VISION & ROSTER SUB-AGENT UPLOAD PIPELINE
  // ==========================================================================
  const callGeminiWithBackoff = async (payload, retries = 3) => {
    const apiUrl = '/api/parse-scorecard';
    let delay = 1000;

    for (let attempt = 0; attempt <= retries; attempt++) {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        return await response.json();
      }
      if (attempt < retries && (response.status === 429 || response.status >= 500)) {
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
      } else {
        let detail = '';
        try {
          const errJson = await response.json();
          detail = errJson?.error?.message || errJson?.error || '';
        } catch {}
        throw new Error(
          `Upload processing failed (${response.status})${detail ? `: ${detail}` : ''}`
        );
      }
    }
  };

  const runCheapRosterSubAgent = async (courseName, rawPlayers, fallbackWeek) => {
    const compactRoster = [];
    teams.forEach((t) => {
      t.players.forEach((p) => {
        compactRoster.push({
          playerId: p.id,
          teamId: t.id,
          name: p.name,
          aliases: p.aliases || [],
        });
      });
    });

    const compactSchedule = schedule.map((s) => ({
      weekNumber: s.weekNumber,
      courseName: s.courseName,
    }));

    try {
      const payload = {
        systemInstruction: {
          parts: [
            {
              text: 'Match TrackMan screenNames to roster playerId and teamId using name and aliases. If non-league guest, set isGuest: true and playerId: "". Match courseName to weekNumber or use fallbackWeek.',
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: JSON.stringify({
                  courseName,
                  fallbackWeek,
                  screenNames: rawPlayers.map((p) => p.screenName),
                  roster: compactRoster,
                  schedule: compactSchedule,
                }),
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              matchedWeekNumber: { type: 'INTEGER' },
              matches: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    screenName: { type: 'STRING' },
                    playerId: { type: 'STRING' },
                    teamId: { type: 'STRING' },
                    isGuest: { type: 'BOOLEAN' },
                  },
                  required: ['screenName', 'playerId', 'teamId', 'isGuest'],
                },
              },
            },
            required: ['matchedWeekNumber', 'matches'],
          },
        },
      };

      const res = await callGeminiWithBackoff(payload);
      const parsed = JSON.parse(res?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');

      const verifiedMatches = rawPlayers.map((rp, idx) => {
        const det = deterministicMatchPlayer(rp.screenName, teams);
        const llmMatch = parsed.matches?.[idx];
        if (det) {
          return { screenName: rp.screenName, playerId: det.playerId, teamId: det.teamId, isGuest: false };
        }
        if (llmMatch && !llmMatch.isGuest && llmMatch.playerId) {
          return llmMatch;
        }
        return { screenName: rp.screenName, playerId: '', teamId: '', isGuest: true };
      });

      return {
        weekNumber: parsed.matchedWeekNumber || fallbackWeek,
        matches: verifiedMatches,
      };
    } catch {
      const fallbackMatches = rawPlayers.map((rp) => {
        const det = deterministicMatchPlayer(rp.screenName, teams);
        if (det) {
          return { screenName: rp.screenName, playerId: det.playerId, teamId: det.teamId, isGuest: false };
        }
        return { screenName: rp.screenName, playerId: '', teamId: '', isGuest: true };
      });
      return { weekNumber: fallbackWeek, matches: fallbackMatches };
    }
  };

  const matchCourseToWeek = (courseName, schedList) => {
    const norm = (str) =>
      String(str || '')
        .toLowerCase()
        .replace(/\b(golf|club|links|course|country|the)\b|&/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
    const target = norm(courseName);
    if (!target) return null;
    const exact = schedList.find((s) => norm(s.courseName) === target);
    if (exact) return exact;
    const partial = schedList.find((s) => {
      const sn = norm(s.courseName);
      return sn.includes(target) || target.includes(sn);
    });
    if (partial) return partial;
    const targetTokens = target.split(/\s+/).filter((t) => t.length >= 3);
    let best = null;
    let bestScore = 0;
    schedList.forEach((s) => {
      const sTokens = norm(s.courseName).split(/\s+/);
      const hits = targetTokens.filter((t) => sTokens.includes(t)).length;
      if (hits > bestScore) {
        bestScore = hits;
        best = s;
      }
    });
    return bestScore > 0 ? best : null;
  };

  const commitParsedRounds = async (roundDocs, summary) => {
    if (db && user) {
      const batch = writeBatch(db);
      roundDocs.forEach((rd) => {
        batch.set(doc(db, 'artifacts', appId, 'public', 'data', 'player_rounds', rd.id), stripUndefined(rd));
      });
      await batch.commit();
    }
    setPlayerRounds((prev) => {
      const map = new Map(prev.map((r) => [r.id, r]));
      roundDocs.forEach((rd) => map.set(rd.id, rd));
      return Array.from(map.values());
    });
    setLastUploadSummary(summary);
    setSelectedWeekView(summary.weekNumber);
    setUploadResultModal({
      status: 'success',
      title: 'Scorecard Uploaded!',
      weekNumber: summary.weekNumber,
      courseName: summary.courseName,
      players: summary.players,
    });
  };

  const handleInstantFilesUpload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0 || isIngesting) return;

    setIsIngesting(true);

    for (const file of files) {
      try {
        const prep = await preprocessScorecardImage(file);

        const visionPrompt = `Read this TrackMan 9-hole scorecard image.
Extract ALL player rows (1 to 6 players).
Return JSON with:
- courseName (string)
- holes: array of 9 objects left-to-right with { number, par, strokeIndex, yards } where strokeIndex is the "Hcp" row (1-18).
- players: array top-to-bottom with:
  * screenName (exact player name shown)
  * trackmanHcp (e.g. "HCP 2, Green" or "HCP +1, Green")
  * grossScores: 9 integers
  * whiteDots: 9 integers (0, 1, or 2) counting white handicap dots in upper-right of each hole
  * redDots: 9 booleans (true if red dot above score, false otherwise).`;

        const visionPayload = {
          contents: [
            {
              role: 'user',
              parts: [
                { text: visionPrompt },
                { inlineData: { mimeType: prep.mimeType, data: prep.base64Data } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                courseName: { type: 'STRING' },
                holes: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      number: { type: 'INTEGER' },
                      par: { type: 'INTEGER' },
                      strokeIndex: { type: 'INTEGER' },
                      yards: { type: 'INTEGER' },
                    },
                    required: ['number', 'par', 'strokeIndex'],
                  },
                },
                players: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      screenName: { type: 'STRING' },
                      trackmanHcp: { type: 'STRING' },
                      grossScores: { type: 'ARRAY', items: { type: 'INTEGER' } },
                      whiteDots: { type: 'ARRAY', items: { type: 'INTEGER' } },
                      redDots: { type: 'ARRAY', items: { type: 'BOOLEAN' } },
                    },
                    required: ['screenName', 'grossScores', 'whiteDots', 'redDots'],
                  },
                },
              },
              required: ['courseName', 'holes', 'players'],
            },
          },
        };

        const visionRes = await callGeminiWithBackoff(visionPayload);
        const visionJson = JSON.parse(visionRes?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');

        if (!visionJson.players || visionJson.players.length === 0) {
          throw new Error('Could not read players from image.');
        }

        const rosterMatch = await runCheapRosterSubAgent(
          visionJson.courseName,
          visionJson.players,
          0
        );

        const wkCfg = uploadTargetWeek
          ? schedule.find((s) => s.weekNumber === Number(uploadTargetWeek))
          : matchCourseToWeek(visionJson.courseName, schedule) ||
            schedule.find((s) => s.weekNumber === rosterMatch.weekNumber);

        if (!wkCfg) {
          throw new Error(
            `Could not match course "${visionJson.courseName || 'Unknown'}" to any scheduled week.`
          );
        }

        const finalWeekNum = wkCfg.weekNumber;
        const holeCount = wkCfg.holes.length;
        // Screenshot uploads never alter schedule pars; use the week's scheduled holes as-is
        const canonicalHoles = wkCfg.holes.map((schedHole) => ({ ...schedHole }));

        const now = Date.now();
        const uploadedNames = [];
        const roundDocs = [];
        const duplicates = [];
        const reviewRows = [];

        visionJson.players.forEach((rp, idx) => {
          const manualTeam =
            uploadTargetPlayerId && idx === 0
              ? teams.find((t) => t.players.some((p) => p.id === uploadTargetPlayerId))
              : null;
          const manualPlayer = manualTeam?.players.find((p) => p.id === uploadTargetPlayerId) || null;

          const m = rosterMatch.matches[idx];
          const resolvedPlayerId = manualPlayer ? manualPlayer.id : m?.playerId;
          const resolvedTeamId = manualTeam ? manualTeam.id : m?.teamId;
          const isGuest = !manualPlayer && (!m || m.isGuest || !resolvedPlayerId);
          const foundTeam = !isGuest ? (manualTeam || teams.find((t) => t.id === resolvedTeamId)) : null;
          const foundPlayer = manualPlayer || foundTeam?.players.find((p) => p.id === resolvedPlayerId);

          const seasonPrefix = seasonsMeta.activeSeasonId === 'season_2026' ? '' : `${seasonsMeta.activeSeasonId}_`;
          const docId = isGuest
            ? `${seasonPrefix}w${finalWeekNum}_guest_${normalizeHandle(rp.screenName || `g${idx}`)}`
            : `${seasonPrefix}w${finalWeekNum}_${resolvedPlayerId}`;

          const roundDoc = {
            id: docId,
            weekNumber: finalWeekNum,
            playerId: isGuest ? docId : resolvedPlayerId,
            teamId: isGuest ? '' : resolvedTeamId,
            playerName: foundPlayer ? foundPlayer.name : rp.screenName,
            screenName: rp.screenName,
            trackmanHcp: rp.trackmanHcp || (foundPlayer ? `HCP ${foundPlayer.hcp}` : 'Guest'),
            courseName: visionJson.courseName || wkCfg.courseName,
            holes: canonicalHoles,
            grossScores: rp.grossScores.slice(0, holeCount),
            whiteDots: rp.whiteDots.slice(0, holeCount),
            redDots: rp.redDots.slice(0, holeCount).map(Boolean),
            sourceType: 'scorecard_upload',
            isGuest,
            isNewJoinerLocked: Boolean(foundPlayer?.isNewJoinerLocked),
            seasonId: seasonsMeta.activeSeasonId,
            uploadedAt: now + idx,
          };

          roundDocs.push(roundDoc);
          if (!isGuest && foundPlayer) {
            uploadedNames.push(`${foundPlayer.name} (${foundTeam.name})`);
          }

          const existing = playerRounds.find(
            (r) =>
              r.id === docId ||
              (!isGuest && Number(r.weekNumber) === finalWeekNum && r.playerId === roundDoc.playerId)
          );
          const newGross = roundDoc.grossScores.reduce((a, b) => a + (Number(b) || 0), 0);
          if (existing) {
            const existingGrossArr = (existing.grossScores || []).slice(0, holeCount).map((n) => Number(n) || 0);
            const newGrossArr = roundDoc.grossScores.slice(0, holeCount).map((n) => Number(n) || 0);
            const existingGross = existingGrossArr.reduce((a, b) => a + b, 0);
            const holeDiffs = canonicalHoles.map((h, hIdx) => ({
              holeNumber: h.number,
              exGross: existingGrossArr[hIdx] ?? 0,
              nwGross: newGrossArr[hIdx] ?? 0,
              changed: (existingGrossArr[hIdx] ?? 0) !== (newGrossArr[hIdx] ?? 0),
            }));
            const diffCount = holeDiffs.filter((d) => d.changed).length;
            duplicates.push({
              docId,
              playerName: roundDoc.playerName,
              existingGross,
              newGross,
            });
            reviewRows.push({
              docId,
              playerName: roundDoc.playerName,
              teamName: foundTeam?.name || '',
              isExisting: true,
              existingGross,
              newGross,
              holeDiffs,
              diffCount,
              expanded: false,
              selected: false,
            });
          } else {
            const newGrossArr = roundDoc.grossScores.slice(0, holeCount).map((n) => Number(n) || 0);
            const holeDiffs = canonicalHoles.map((h, hIdx) => ({
              holeNumber: h.number,
              nwGross: newGrossArr[hIdx] ?? 0,
              changed: false,
            }));
            reviewRows.push({
              docId,
              playerName: roundDoc.playerName,
              teamName: foundTeam?.name || '',
              isExisting: false,
              existingGross: null,
              newGross,
              holeDiffs,
              diffCount: 0,
              expanded: false,
              selected: true,
            });
          }
        });

        const summary = {
          weekNumber: finalWeekNum,
          courseName: visionJson.courseName || wkCfg.courseName,
          players: uploadedNames,
        };

        if (duplicates.length > 0) {
          setPendingDuplicateUpload({
            weekNumber: finalWeekNum,
            courseName: summary.courseName,
            roundDocs,
            summary,
            duplicates,
            reviewRows,
          });
        } else {
          await commitParsedRounds(roundDocs, summary);
        }
      } catch (err) {
        setUploadResultModal({
          status: 'error',
          title: 'Upload Failed',
          message: err.message || 'Upload failed. Please try again.',
        });
      }
    }

    setIsIngesting(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ==========================================================================
  // 5. COMMISSIONER ACTIONS (PASSWORD, TEAM MAPPING, ADD/REMOVE, OVERRIDES)
  // ==========================================================================
  const handleSelectSeason = (nextSeasonId) => {
    hasUserSelectedSeasonRef.current = true;
    if (nextSeasonId === viewingSeasonId) return;
    if (!db) {
      const updatedLocal = {
        ...localSeasonConfigs,
        [viewingSeasonId]: {
          teams,
          schedule,
          playoffOverrides,
          finalIndividualsPaidIds,
          finalIndTieOrders,
          commissionerPin,
        },
      };
      setLocalSeasonConfigs(updatedLocal);
      const targetCfg = updatedLocal[nextSeasonId];
      if (targetCfg) {
        setTeams(targetCfg.teams);
        setSchedule(targetCfg.schedule);
        setPlayoffOverrides(targetCfg.playoffOverrides || {});
        setFinalIndividualsPaidIds(targetCfg.finalIndividualsPaidIds || []);
        setFinalIndTieOrders(targetCfg.finalIndTieOrders || {});
        setCommissionerPin(targetCfg.commissionerPin || 'password');
      }
    }
    setSelectedTeamDetailId(null);
    setUserSelectedWeekView(null);
    setSelectedStatPlayerId(null);
    setViewingSeasonId(nextSeasonId);
  };

  const stripUndefined = (val) => {
    if (Array.isArray(val)) return val.map((v) => (v === undefined ? null : stripUndefined(v)));
    if (val && typeof val === 'object') {
      const out = {};
      Object.entries(val).forEach(([k, v]) => {
        if (v !== undefined) out[k] = stripUndefined(v);
      });
      return out;
    }
    return val;
  };

  const handleSaveScheduleConfig = async (nextSchedule) => {
    const cleanSchedule = stripUndefined(nextSchedule);
    setSchedule(cleanSchedule);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { schedule: cleanSchedule, updatedAt: Date.now() },
        { merge: true }
      );
    }
    triggerToast('Saved course schedule.');
  };

  const trackmanScheduleBookmarkletCode = String.raw`javascript:(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const norm=s=>(s||'').replace(/\s+/g,' ').trim();const cards=[...document.querySelectorAll('[data-testid="round-card"]')];if(!cards.length){const b=document.createElement('div');b.textContent='Open the TrackMan Round(s) tab first, then click again!';b.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;background:#DC2626;color:#fff;padding:12px 18px;border-radius:12px;font:bold 13px sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)';document.body.appendChild(b);setTimeout(()=>b.remove(),4500);return;}const months={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};const parseStartDate=(txt)=>{const t=norm(txt);const m=t.match(/([A-Za-z]{3})\s+([0-9]{1,2})(?:,\s*([0-9]{4}))?/);if(!m)return'';const sm=months[m[1].toLowerCase()];const sd=parseInt(m[2],10);if(!sm||!sd)return'';let sy=m[3]?parseInt(m[3],10):0;if(!sy){const yrs=t.match(/(20[0-9]{2})/g);const nowD=new Date();const curY=nowD.getFullYear();const curM=nowD.getMonth()+1;const endMMatch=t.match(/-\s*([A-Za-z]{3})\s+[0-9]{1,2}/);const endM=endMMatch?months[endMMatch[1].toLowerCase()]||sm:sm;let endY=yrs?parseInt(yrs[yrs.length-1],10):curY;if(!yrs&&curM>=8&&endM<=4)endY=curY+1;sy=(sm>=9&&endM<=4)?endY-1:endY;}return sm+'/'+sd+'/'+sy;};const rounds=[];for(let i=0;i<cards.length;i++){const c=cards[i];const title=norm(c.querySelector('[data-testid="round-card-title"]')?.innerText);const rm=title.match(/^R(\d+)\b/i);const wn=rm?parseInt(rm[1],10):(i+1);const targetChip='R'+wn;const clickable=c.firstElementChild||c;clickable.click();for(let t=0;t<25;t++){const chip=norm(document.querySelector('[data-testid="round-detail-number"]')?.innerText);if(chip.toUpperCase()===targetChip.toUpperCase())break;await sleep(100);}await sleep(120);const courseName=norm(document.querySelector('[data-testid="round-detail-course-name"]')?.innerText)||title.replace(/^R\d+:\s*/i,'');const cardDates=norm(c.querySelector('[data-testid="round-card-dates"]')?.innerText);const playDate=parseStartDate(cardDates);const nineLabel=norm(document.querySelector('[data-testid="round-detail-holes-to-play"]')?.innerText);const teeRaw=norm(document.querySelector('[data-testid="round-detail-mens-tee"]')?.innerText);const teeName=teeRaw?teeRaw.split(/\s+-\s+/)[0].trim():'';const putRaw=norm(document.querySelector('[data-testid="round-detail-putting"]')?.innerText);const gm=putRaw.match(/(\d+(?:\.\d+)?)\s*ft/i);const gimmieDistance=gm?(gm[1]+' Feet'):(putRaw?putRaw.split(/\s+-\s+/)[0].trim():'');const wind=norm(document.querySelector('[data-testid="round-detail-wind-speed"]')?.innerText);const fairwayFirmness=norm(document.querySelector('[data-testid="round-detail-fairway-firmness"]')?.innerText);const greenFirmness=norm(document.querySelector('[data-testid="round-detail-green-firmness"]')?.innerText);const greenStimp=norm(document.querySelector('[data-testid="round-detail-green-stimp"]')?.innerText);const ctpRaw=norm(document.querySelector('[data-testid="round-detail-closest-to-pin"]')?.innerText);const cm=ctpRaw.match(/(\d+)/);const ctpHole=cm?parseInt(cm[1],10):'';const pinLocation=norm(document.querySelector('[data-testid="round-detail-pin-position"],[data-testid="round-detail-pin-location"],[data-testid="round-detail-pins"]')?.innerText);rounds.push({weekNumber:wn,playDate,courseName,nineLabel,teeName,gimmieDistance,wind,fairwayFirmness,greenFirmness,greenStimp,ctpHole,pinLocation});}const out=JSON.stringify({source:'trackman_schedule',rounds});try{await navigator.clipboard.writeText(out);}catch{const ta=document.createElement('textarea');ta.value=out;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}const b=document.createElement('div');b.textContent='Copied '+rounds.length+' round(s) from TrackMan Schedule! Paste into Commissioner → Schedule & Courses.';b.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;background:#FF5500;color:#fff;padding:12px 18px;border-radius:12px;font:bold 13px sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)';document.body.appendChild(b);setTimeout(()=>b.remove(),5500);})();`;

  const handleImportScheduleData = async () => {
    if (!isAdminUnlocked || !scheduleImportText.trim()) return;
    let parsed;
    try {
      parsed = JSON.parse(scheduleImportText.trim());
    } catch {
      triggerToast('Could not parse Schedule JSON. Make sure you copied the full output.', 'error');
      return;
    }
    if (parsed?.source !== 'trackman_schedule' || !Array.isArray(parsed.rounds) || parsed.rounds.length === 0) {
      triggerToast('Invalid JSON. Use the TrackMan Schedule Sync bookmarklet on the Round(s) tab.', 'error');
      return;
    }
    const byWeek = new Map(parsed.rounds.map((r) => [Number(r.weekNumber), r]));
    const nextSchedule = schedule.map((wk) => {
      const rd = byWeek.get(Number(wk.weekNumber));
      if (!rd) return wk;
      const courseChanged =
        rd.courseName &&
        rd.courseName.trim().toLowerCase() !== String(wk.courseName || '').trim().toLowerCase();
      const rawNine = String(rd.nineLabel || '').trim();
      const cleanNine = rawNine === '18' ? '18 Holes' : rawNine || wk.nineLabel || 'Back 9';
      return {
        ...wk,
        playDate: rd.playDate || wk.playDate || '',
        courseName: rd.courseName || wk.courseName || '',
        nineLabel: cleanNine,
        teeName: rd.teeName || wk.teeName || '',
        gimmieDistance: rd.gimmieDistance || wk.gimmieDistance || '8 Feet',
        wind: rd.wind || wk.wind || 'No Wind',
        fairwayFirmness: rd.fairwayFirmness || wk.fairwayFirmness || 'Hard',
        greenFirmness: rd.greenFirmness || wk.greenFirmness || 'Medium',
        greenStimp: rd.greenStimp || wk.greenStimp || '9',
        pinLocation: rd.pinLocation || wk.pinLocation || 'Easy',
        ctpHole:
          wk.stage === 'REGULAR' && rd.ctpHole !== '' && rd.ctpHole != null
            ? Number(rd.ctpHole)
            : (wk.ctpHole ?? ''),
        holesVerifiedFromUpload: courseChanged ? false : Boolean(wk.holesVerifiedFromUpload),
      };
    });
    try {
      await handleSaveScheduleConfig(nextSchedule);
      setScheduleImportText('');
      triggerToast(`Synced ${parsed.rounds.length} round(s) from TrackMan Schedule!`);
    } catch (err) {
      triggerToast(`Updated locally, but cloud save failed: ${err?.message || 'Unknown error'}`, 'error');
    }
  };

  const handleCreateNewSeason = async (e) => {
    e.preventDefault();
    const cleanName = newSeasonDraft.name.trim();
    if (!cleanName) return;

    const newSeasonId = `season_${Date.now()}`;
    const champWinnerId =
      leagueState.playoffs.champMatch.winner?.teamId || leagueState.standings[0]?.teamId || '';

    const nextTeams = newSeasonDraft.carryOverTeams
      ? teams.map((t) => ({
          ...t,
          manualPriorWins:
            newSeasonDraft.applyWinnerPenalty && t.id === champWinnerId ? 1 : 0,
        }))
      : [];

    const nextSchedule = schedule.map((wk) => ({
      ...wk,
      ctpPlayerId: '',
      ctpDistance: '',
      holesVerifiedFromUpload: false,
    }));

    const nextSeasonsList = seasonsMeta.seasons.map((s) =>
      s.id === seasonsMeta.activeSeasonId ? { ...s, status: 'ARCHIVED' } : s
    );
    nextSeasonsList.unshift({
      id: newSeasonId,
      name: cleanName,
      status: 'ACTIVE',
      createdAt: Date.now(),
    });

    const nextMeta = {
      activeSeasonId: newSeasonId,
      seasons: nextSeasonsList,
    };

    if (db && user) {
      const batch = writeBatch(db);
      batch.set(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', 'seasons_index'),
        nextMeta
      );
      batch.set(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', newSeasonId),
        {
          teams: nextTeams,
          schedule: nextSchedule,
          playoffOverrides: {},
          finalIndividualsPaidIds: [],
          finalIndTieOrders: {},
          commissionerPin,
          updatedAt: Date.now(),
        }
      );
      await batch.commit();
    } else {
      setLocalSeasonConfigs((prev) => ({
        ...prev,
        [viewingSeasonId]: {
          teams,
          schedule,
          playoffOverrides,
          finalIndividualsPaidIds,
          finalIndTieOrders,
          commissionerPin,
        },
        [newSeasonId]: {
          teams: nextTeams,
          schedule: nextSchedule,
          playoffOverrides: {},
          finalIndividualsPaidIds: [],
          finalIndTieOrders: {},
          commissionerPin,
        },
      }));
    }

    setSeasonsMeta(nextMeta);
    setTeams(nextTeams);
    setSchedule(nextSchedule);
    setPlayoffOverrides({});
    setFinalIndividualsPaidIds([]);
    setFinalIndTieOrders({});
    setViewingSeasonId(newSeasonId);
    setNewSeasonModalOpen(false);
    setAdminSubTab('schedule');
    triggerToast(`Started ${cleanName}! Configure courses in Schedule & Courses.`);
  };

  const trackmanBookmarkletCode = String.raw`javascript:(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));const norm=s=>(s||'').trim();const openCombo=el=>el.dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true,view:window}));const findCardRow=name=>[...document.querySelectorAll('[data-testid="scorecard-row"]')].find(sr=>norm(sr.querySelector('[data-testid="player-name"]')?.innerText).toLowerCase()===name.toLowerCase());const scrapeCurrentView=async()=>{const lbRows=[...document.querySelectorAll('[role="row"].MuiDataGrid-row')];const players=[];const seen=new Set();let courseName='';let holes=[];for(const row of lbRows){const pCell=row.querySelector('[data-field="player"]');const tCell=row.querySelector('[data-field="thru"]');const rawName=norm(pCell?.innerText);const thruTxt=norm(tCell?.innerText);if(!rawName||!thruTxt||thruTxt==='-'||seen.has(rawName.toLowerCase()))continue;seen.add(rawName.toLowerCase());let sRow=findCardRow(rawName);if(!sRow){(pCell||row).click();for(let t=0;t<25;t++){await sleep(150);sRow=findCardRow(rawName);if(sRow)break;}}if(!sRow)continue;const card=sRow.closest('[data-testid="scorecard-table"]');if(!card)continue;if(!courseName){const wrap=card.closest('.MuiGrid-container')?.parentElement?.parentElement||document;courseName=norm(wrap.querySelector('[data-testid="course-name"]')?.innerText||document.querySelector('[data-testid="course-name"]')?.innerText);}if(holes.length===0){const siEls=[...card.querySelectorAll('[data-testid="stroke-index"]')];const parRow=[...card.querySelectorAll('tr')].find(r=>/^Par\b/i.test(norm(r.querySelector('td')?.innerText)));const parCells=parRow?[...parRow.querySelectorAll('td')].slice(1):[];holes=siEls.map((el,i)=>{const pTxt=norm(parCells[i]?.innerText);const parNum=parseInt((pTxt.match(/\d+/)||[])[0],10)||4;const ydsMatch=pTxt.match(/\b(\d{2,3})\b/g);const yards=ydsMatch&&ydsMatch.length>1?parseInt(ydsMatch[1],10):0;return{number:parseInt(el.dataset.holdenumber||el.dataset.holenumber,10)||(i+1),par:parNum,strokeIndex:parseInt(norm(el.innerText),10)||9,yards};});}const hcpEl=sRow.querySelector('[data-testid="player-hcp"]');const teeEl=sRow.querySelector('[data-testid="player-tee"]');const trackmanHcp=(hcpEl?norm(hcpEl.innerText):'')+(teeEl?norm(teeEl.innerText):'');const cells=[...sRow.querySelectorAll('[data-testid="score-cell"]')];const grossScores=[];const whiteDots=[];const redDots=[];cells.forEach(c=>{const gEl=c.querySelector('[data-testid="score-cell-gross-score"]');const gross=parseInt(norm(gEl?.innerText),10)||4;const pos=c.querySelectorAll('[data-testid="score-cell-hcp-stroke"][data-hcpstroketype="positive"]').length;const neg=c.querySelectorAll('[data-testid="score-cell-hcp-stroke"]:not([data-hcpstroketype="positive"])').length;grossScores.push(gross);whiteDots.push(pos);redDots.push(neg>0);});players.push({screenName:norm(sRow.querySelector('[data-testid="player-name"]')?.innerText)||rawName,trackmanHcp,grossScores,whiteDots,redDots});}return{courseName,holes,players};};const grabCtp=async()=>{let ctpWinnerName='';let ctpDistance='';for(let t=0;t<18;t++){await sleep(180);const ctpRows=[...document.querySelectorAll('[role="row"].MuiDataGrid-row')];const winRow=ctpRows.find(r=>norm(r.querySelector('[data-field="rank"]')?.innerText)==='1');if(winRow&&/'|"|ft|m\b/i.test(winRow.innerText)){const cCells=[...winRow.querySelectorAll('[role="cell"]')].map(c=>norm(c.innerText)).filter(Boolean);const lines=winRow.innerText.split('\n').map(norm).filter(Boolean);ctpWinnerName=norm(winRow.querySelector('[data-field="player"]')?.innerText)||cCells.find(x=>!/^\d+$/.test(x)&&!/'|"|ft|m\b/i.test(x))||lines.find(x=>!/^\d+$/.test(x)&&!/'|"|ft|m\b/i.test(x))||cCells[1]||'';ctpDistance=cCells[cCells.length-1]||'';break;}}return{ctpWinnerName,ctpDistance};};const findRoundCombo=()=>{const lbWrap=document.querySelector('[data-testid="leaderboard-type"]');const byTestId=document.querySelector('[data-testid*="round" i] [aria-haspopup="listbox"],[data-testid*="round" i] [role="button"]');if(byTestId)return byTestId;return[...document.querySelectorAll('[aria-haspopup="listbox"],[role="button"]')].find(el=>(!lbWrap||!lbWrap.contains(el))&&(/^(All|Round\s*\d+)$/i.test(norm(el.innerText))||/\bRound\b/i.test(norm(el.closest('.MuiFormControl-root')?.innerText))));};let outObj=null;let msg='';const roundCombo=findRoundCombo();if(roundCombo){openCombo(roundCombo);await sleep(350);const roundOpts=[...document.querySelectorAll('[role="option"],li')].map(li=>({text:norm(li.innerText),m:norm(li.innerText).match(/^Round\s*(\d+)\b/i)})).filter(x=>x.m).map(x=>({roundNumber:parseInt(x.m[1],10),label:x.text})).sort((a,b)=>a.roundNumber-b.roundNumber);document.body.click();await sleep(150);if(roundOpts.length>0){const rounds=[];for(const ro of roundOpts){const rc=findRoundCombo();if(!rc)break;openCombo(rc);await sleep(300);const opt=[...document.querySelectorAll('[role="option"],li')].find(li=>norm(li.innerText)===ro.label);if(!opt)continue;opt.click();await sleep(550);const view=await scrapeCurrentView();if(view.players.length===0){if(rounds.length>0)break;continue;}rounds.push({roundNumber:ro.roundNumber,courseName:view.courseName,holes:view.holes,players:view.players,ctpWinnerName:'',ctpDistance:''});}try{const lbCombo=document.querySelector('[data-testid="leaderboard-type"] [aria-haspopup="listbox"],[data-testid="leaderboard-type"] [role="button"]');if(lbCombo&&rounds.length>0){if(!/Closest to the pin/i.test(lbCombo.innerText)){openCombo(lbCombo);await sleep(350);const ctpOpt=[...document.querySelectorAll('[role="option"],li')].find(li=>/Closest to the pin/i.test(li.innerText));if(ctpOpt){ctpOpt.click();await sleep(450);}}for(const rd of rounds){const rc=findRoundCombo();if(rc){openCombo(rc);await sleep(250);const rOpt=[...document.querySelectorAll('[role="option"],li')].find(li=>new RegExp('^Round\\s*'+rd.roundNumber+'\\b','i').test(norm(li.innerText)));if(rOpt){rOpt.click();await sleep(450);}}const ctp=await grabCtp();rd.ctpWinnerName=ctp.ctpWinnerName;rd.ctpDistance=ctp.ctpDistance;}}}catch{}const totalCards=rounds.reduce((s,r)=>s+r.players.length,0);outObj={source:'trackman_portal_multi',rounds};msg='Copied '+rounds.length+' round(s) ('+totalCards+' scorecards) from TrackMan! Paste into Commissioner.';}}if(!outObj){const view=await scrapeCurrentView();let ctpWinnerName='';let ctpDistance='';try{const combo=document.querySelector('[data-testid="leaderboard-type"] [aria-haspopup="listbox"],[data-testid="leaderboard-type"] [role="button"]');if(combo){if(!/Closest to the pin/i.test(combo.innerText)){openCombo(combo);await sleep(400);const opt=[...document.querySelectorAll('[role="option"],li')].find(li=>/Closest to the pin/i.test(li.innerText));if(opt)opt.click();}const ctp=await grabCtp();ctpWinnerName=ctp.ctpWinnerName;ctpDistance=ctp.ctpDistance;}}catch{}outObj={source:'trackman_portal',courseName:view.courseName,holes:view.holes,players:view.players,ctpWinnerName,ctpDistance};msg='Copied '+view.players.length+' players'+(ctpWinnerName?' + CTP ('+ctpWinnerName+' '+ctpDistance+')':'')+' for '+(view.courseName||'TrackMan')+'! Paste into Commissioner.';}const out=JSON.stringify(outObj);try{await navigator.clipboard.writeText(out);}catch{const ta=document.createElement('textarea');ta.value=out;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();}const b=document.createElement('div');b.textContent=msg;b.style.cssText='position:fixed;bottom:20px;right:20px;z-index:999999;background:#FF5500;color:#fff;padding:12px 18px;border-radius:12px;font:bold 13px sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.25)';document.body.appendChild(b);setTimeout(()=>b.remove(),5500);})();`;

  const handleImportPortalData = async () => {
    if (!isAdminUnlocked || !portalImportText.trim()) return;
    try {
      const parsed = JSON.parse(portalImportText.trim());
      const incomingRounds =
        parsed.source === 'trackman_portal_multi' && Array.isArray(parsed.rounds)
          ? parsed.rounds
          : [parsed];

      const validRounds = incomingRounds.filter(
        (rd) => Array.isArray(rd.players) && rd.players.length > 0
      );
      if (validRounds.length === 0) {
        triggerToast('No player rounds found in pasted TrackMan data.', 'error');
        return;
      }

      const now = Date.now();
      const allRoundDocs = [];
      let updatedSched = [...schedule];
      let schedChanged = false;
      let lastSummary = null;
      let preservedOverridesCount = 0;
      let preservedUploadsCount = 0;
      const importedWeeks = [];

      validRounds.forEach((rdObj, rIdx) => {
        const wkCfg =
          matchCourseToWeek(rdObj.courseName, updatedSched) ||
          (rdObj.roundNumber
            ? updatedSched.find((s) => s.weekNumber === Number(rdObj.roundNumber))
            : null) ||
          updatedSched.find((s) => s.weekNumber === selectedWeekView);

        if (!wkCfg) return;

        const finalWeekNum = wkCfg.weekNumber;
        importedWeeks.push(finalWeekNum);
        const targetHoleCount = rdObj.holes?.length > 0 ? rdObj.holes.length : wkCfg.holes.length;
        const holeCount = targetHoleCount;
        const canonicalHoles = Array.from({ length: targetHoleCount }, (_, idx) => {
          const schedHole = wkCfg.holes[idx] || {};
          const extHole = rdObj.holes?.[idx];
          return {
            number: extHole?.number || schedHole.number || idx + 1,
            par: extHole?.par || schedHole.par || 4,
            strokeIndex: extHole?.strokeIndex || schedHole.strokeIndex || 9,
            yards: (extHole?.yards && extHole.yards > 0 ? extHole.yards : schedHole.yards) || 0,
          };
        });

        const ctpMatch = rdObj.ctpWinnerName
          ? deterministicMatchPlayer(rdObj.ctpWinnerName, teams)
          : null;
        const holesDifferFromSchedule =
          rdObj.holes?.length > 0 &&
          (rdObj.holes.length !== wkCfg.holes.length ||
            canonicalHoles.some(
              (ch, idx) =>
                ch.number !== wkCfg.holes[idx]?.number ||
                ch.par !== wkCfg.holes[idx]?.par ||
                ch.strokeIndex !== wkCfg.holes[idx]?.strokeIndex
            ));
        const shouldUpdateHoles =
          rdObj.holes?.length > 0 && (!wkCfg.holesVerifiedFromUpload || holesDifferFromSchedule);
        const shouldUpdateCtp = Boolean(ctpMatch?.playerId);

        if (shouldUpdateHoles || shouldUpdateCtp) {
          schedChanged = true;
          updatedSched = updatedSched.map((s) => {
            if (s.weekNumber !== finalWeekNum) return s;
            return {
              ...s,
              ...(shouldUpdateHoles ? { holes: canonicalHoles, holesVerifiedFromUpload: true } : {}),
              ...(shouldUpdateCtp
                ? { ctpPlayerId: ctpMatch.playerId, ctpDistance: rdObj.ctpDistance || s.ctpDistance || '' }
                : {}),
            };
          });
        }

        const importedNames = [];
        rdObj.players.forEach((rp, idx) => {
          const det = deterministicMatchPlayer(rp.screenName, teams);
          const isGuest = !det;
          const foundTeam = !isGuest ? teams.find((t) => t.id === det.teamId) : null;
          const foundPlayer = foundTeam?.players.find((p) => p.id === det.playerId);

          const seasonPrefix = seasonsMeta.activeSeasonId === 'season_2026' ? '' : `${seasonsMeta.activeSeasonId}_`;
          const docId = isGuest
            ? `${seasonPrefix}w${finalWeekNum}_guest_${normalizeHandle(rp.screenName || `g${idx}`)}`
            : `${seasonPrefix}w${finalWeekNum}_${det.playerId}`;

          const existing = playerRounds.find((r) => r.id === docId);
          if (existing?.sourceType === 'scorecard_upload') {
            preservedUploadsCount += 1;
            return;
          }
          const existingOverrides = Array.isArray(existing?.overriddenHoles)
            ? existing.overriddenHoles.slice(0, holeCount)
            : Array(holeCount).fill(false);

          const incomingGross = (rp.grossScores || []).slice(0, holeCount);
          const incomingWhite = (rp.whiteDots || []).slice(0, holeCount);
          const incomingRed = (rp.redDots || []).slice(0, holeCount).map(Boolean);

          const mergedGross = [];
          const mergedWhite = [];
          const mergedRed = [];
          for (let hIdx = 0; hIdx < holeCount; hIdx++) {
            if (existingOverrides[hIdx] && existing) {
              mergedGross.push(existing.grossScores?.[hIdx] ?? incomingGross[hIdx]);
              mergedWhite.push(existing.whiteDots?.[hIdx] ?? incomingWhite[hIdx]);
              mergedRed.push(Boolean(existing.redDots?.[hIdx]));
              preservedOverridesCount += 1;
            } else {
              mergedGross.push(incomingGross[hIdx]);
              mergedWhite.push(incomingWhite[hIdx]);
              mergedRed.push(incomingRed[hIdx]);
            }
          }

          allRoundDocs.push({
            id: docId,
            weekNumber: finalWeekNum,
            playerId: isGuest ? docId : det.playerId,
            teamId: isGuest ? '' : det.teamId,
            playerName: foundPlayer ? foundPlayer.name : rp.screenName,
            screenName: rp.screenName,
            trackmanHcp: rp.trackmanHcp || (foundPlayer ? `HCP ${foundPlayer.hcp}` : 'Guest'),
            courseName: rdObj.courseName || wkCfg.courseName,
            holes: canonicalHoles,
            grossScores: mergedGross,
            whiteDots: mergedWhite,
            redDots: mergedRed,
            overriddenHoles: existingOverrides,
            mulligans: Number(rp.mulligans) || 0,
            isGuest,
            isNewJoinerLocked: Boolean(existing?.isNewJoinerLocked || foundPlayer?.isNewJoinerLocked),
            seasonId: seasonsMeta.activeSeasonId,
            uploadedAt: now + rIdx * 100 + idx,
          });
          importedNames.push(foundPlayer ? foundPlayer.name : `${rp.screenName} (Guest)`);
        });

        lastSummary = {
          weekNumber: finalWeekNum,
          courseName: rdObj.courseName || wkCfg.courseName,
          players: importedNames,
        };
      });

      if (allRoundDocs.length === 0) {
        if (preservedUploadsCount > 0) {
          setPortalImportText('');
          triggerToast(`Skipped ${preservedUploadsCount} round(s) — manual scorecard uploads are protected from TrackMan sync.`);
        } else {
          triggerToast('Could not match any imported TrackMan rounds to a scheduled week.', 'error');
        }
        return;
      }

      if (schedChanged) {
        const cleanSched = stripUndefined(updatedSched);
        setSchedule(cleanSched);
        if (db && user) {
          await setDoc(
            doc(db, 'artifacts', appId, 'public', 'data', 'league_config', seasonsMeta.activeSeasonId),
            { schedule: cleanSched, updatedAt: Date.now() },
            { merge: true }
          );
        }
      }

      await commitParsedRounds(allRoundDocs, lastSummary);
      setPortalImportText('');
      if (importedWeeks.length > 1 || preservedOverridesCount > 0 || preservedUploadsCount > 0) {
        const uniqueWks = [...new Set(importedWeeks)].map((w) => `W${w}`).join(', ');
        const notes = [];
        if (preservedOverridesCount > 0) notes.push(`kept ${preservedOverridesCount} hole override(s)`);
        if (preservedUploadsCount > 0) notes.push(`preserved ${preservedUploadsCount} manual upload(s)`);
        triggerToast(
          `Imported ${allRoundDocs.length} scorecards (${uniqueWks})${
            notes.length ? ` • ${notes.join(', ')}` : ''
          }.`
        );
      }
    } catch (err) {
      triggerToast(`Invalid TrackMan data: ${err.message}`, 'error');
    }
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(commissionerPin)) {
      setIsAdminUnlocked(true);
      setPinError(false);
      setPinInput('');
    } else {
      setPinError(true);
    }
  };

  const handleSaveNewPin = async () => {
    const clean = newPinInput.trim();
    if (clean.length < 4 || !db || !user) {
      triggerToast('Password must be at least 4 characters.', 'error');
      return;
    }
    setCommissionerPin(clean);
    setNewPinInput('');
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
      { commissionerPin: clean, updatedAt: Date.now() },
      { merge: true }
    );
    triggerToast('Commissioner password updated.');
  };

  const handleSaveTeamMapping = async () => {
    if (!editingTeamDraft || !db || !user) return;
    const nextTeams = teams.map((t) =>
      t.id === editingTeamDraft.id ? editingTeamDraft : t
    );
    setTeams(nextTeams);
    setEditingTeamDraft(null);
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
      { teams: nextTeams, updatedAt: Date.now() },
      { merge: true }
    );
    triggerToast(`Saved team & TrackMan handle mappings for ${editingTeamDraft.name}.`);
  };

  const handleAddTeam = async (e) => {
    e.preventDefault();
    if (!newTeamDraft.name.trim() || !newTeamDraft.p1Name.trim() || !newTeamDraft.p2Name.trim() || !db || !user) {
      triggerToast('Team name and both player names are required.', 'error');
      return;
    }
    const now = Date.now();
    const parseAliases = (str, fallbackName) => {
      const list = str
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (list.length === 0) list.push(fallbackName.trim().toUpperCase());
      return list;
    };

    const createdTeam = {
      id: `t_${now}`,
      name: newTeamDraft.name.trim(),
      manualPriorWins: 0,
      players: [
        {
          id: `p_${now}_1`,
          name: newTeamDraft.p1Name.trim(),
          hcp: newTeamDraft.p1Hcp.trim() || '10.0',
          aliases: parseAliases(newTeamDraft.p1Aliases, newTeamDraft.p1Name),
        },
        {
          id: `p_${now}_2`,
          name: newTeamDraft.p2Name.trim(),
          hcp: newTeamDraft.p2Hcp.trim() || '12.0',
          aliases: parseAliases(newTeamDraft.p2Aliases, newTeamDraft.p2Name),
        },
      ],
    };

    const nextTeams = [...teams, createdTeam];
    setTeams(nextTeams);
    setNewTeamModalOpen(false);
    setNewTeamDraft({
      name: '',
      p1Name: '',
      p1Hcp: '10.0',
      p1Aliases: '',
      p2Name: '',
      p2Hcp: '12.0',
      p2Aliases: '',
    });

    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
      { teams: nextTeams, updatedAt: Date.now() },
      { merge: true }
    );
    triggerToast(`Added team "${createdTeam.name}".`);
  };

  const handleRemoveTeam = async (teamId, teamName) => {
    if (!db || !user) return;
    const nextTeams = teams.filter((t) => t.id !== teamId);
    setTeams(nextTeams);
    if (selectedTeamDetailId === teamId) setSelectedTeamDetailId(null);
    await setDoc(
      doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
      { teams: nextTeams, updatedAt: Date.now() },
      { merge: true }
    );
    triggerToast(`Removed team "${teamName}".`);
  };

  const handleAdjustTeamManualWins = async (teamId, delta) => {
    const nextTeams = teams.map((t) =>
      t.id === teamId
        ? { ...t, manualPriorWins: Math.max(0, (Number(t.manualPriorWins) || 0) + delta) }
        : t
    );
    setTeams(nextTeams);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { teams: nextTeams, updatedAt: Date.now() },
        { merge: true }
      );
    }
  };

  const handleToggleNewJoinerLock = async (teamId, playerId) => {
    const nextTeams = teams.map((t) =>
      t.id === teamId
        ? {
            ...t,
            players: t.players.map((p) =>
              p.id === playerId ? { ...p, isNewJoinerLocked: !p.isNewJoinerLocked } : p
            ),
          }
        : t
    );
    setTeams(nextTeams);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { teams: nextTeams, updatedAt: Date.now() },
        { merge: true }
      );
    }
    triggerToast('Updated player handicap lock status.');
  };

  const handleToggleFinalIndPaid = async (playerId) => {
    if (!isAdminUnlocked) return;
    const nextPaid = finalIndividualsPaidIds.includes(playerId)
      ? finalIndividualsPaidIds.filter((id) => id !== playerId)
      : [...finalIndividualsPaidIds, playerId];
    setFinalIndividualsPaidIds(nextPaid);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { finalIndividualsPaidIds: nextPaid, updatedAt: Date.now() },
        { merge: true }
      );
    }
  };

  const handleSetFinalIndTieOrder = async (playerId, orderVal) => {
    if (!isAdminUnlocked) return;
    const nextOrders = { ...finalIndTieOrders };
    if (!orderVal) {
      delete nextOrders[playerId];
    } else {
      nextOrders[playerId] = Number(orderVal);
    }
    setFinalIndTieOrders(nextOrders);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { finalIndTieOrders: nextOrders, updatedAt: Date.now() },
        { merge: true }
      );
    }
  };

  const handleUpdateWeekCtp = async (weekNumber, ctpPlayerId, ctpDistance) => {
    const nextSchedule = schedule.map((wk) =>
      wk.weekNumber === weekNumber ? { ...wk, ctpPlayerId, ctpDistance } : wk
    );
    setSchedule(nextSchedule);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { schedule: nextSchedule, updatedAt: Date.now() },
        { merge: true }
      );
    }
    triggerToast(`Updated Week ${weekNumber} Closest to the Pin.`);
  };

  const handlePlayoffAdvanceOverride = async (matchId, winnerTeamId) => {
    if (!isAdminUnlocked) return;
    const nextOverrides = { ...playoffOverrides };
    if (nextOverrides[matchId] === winnerTeamId) {
      delete nextOverrides[matchId];
    } else {
      nextOverrides[matchId] = winnerTeamId;
    }
    setPlayoffOverrides(nextOverrides);
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
        { playoffOverrides: nextOverrides, updatedAt: Date.now() },
        { merge: true }
      );
    }
  };

  const handleSaveAdminRoundOverride = async () => {
    if (!editingRoundModal) return;
    const holeCount = (editingRoundModal.grossScores || []).length;
    const prevOverrides = Array.isArray(editingRoundModal.overriddenHoles)
      ? editingRoundModal.overriddenHoles
      : Array(holeCount).fill(false);
    const nextOverrides = Array.from({ length: holeCount }, (_, i) => {
      if (prevOverrides[i]) return true;
      const gChanged =
        editingRoundModal.originalGrossScores &&
        editingRoundModal.grossScores[i] !== editingRoundModal.originalGrossScores[i];
      const wChanged =
        editingRoundModal.originalWhiteDots &&
        (editingRoundModal.whiteDots[i] || 0) !== (editingRoundModal.originalWhiteDots[i] || 0);
      const rChanged =
        editingRoundModal.originalRedDots &&
        Boolean(editingRoundModal.redDots[i]) !== Boolean(editingRoundModal.originalRedDots[i]);
      return Boolean(gChanged || wChanged || rChanged);
    });

    const { originalGrossScores, originalWhiteDots, originalRedDots, ...cleanRound } =
      editingRoundModal;
    const updatedRound = {
      ...cleanRound,
      overriddenHoles: nextOverrides,
      updatedAt: Date.now(),
    };
    setPlayerRounds((prev) => prev.map((r) => (r.id === updatedRound.id ? updatedRound : r)));
    if (db && user) {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'player_rounds', editingRoundModal.id),
        updatedRound
      );
    }
    setEditingRoundModal(null);
    triggerToast('Saved round adjustment.');
  };

  const handleDeleteStoredRound = async (roundId) => {
    if (!db || !user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'player_rounds', roundId));
    if (editingRoundModal?.id === roundId) setEditingRoundModal(null);
    triggerToast('Removed player round.');
  };

  const handleExportWeekCsv = (wkEval) => {
    if (!wkEval) return;
    const headers = [
      'Pos',
      'Team',
      ...wkEval.config.holes.map((h) => `H${h.number}`),
      'Net',
      'To Par',
    ];
    const rows = wkEval.completedTeams.map((ct, i) => [
      i + 1,
      `"${ct.teamName}"`,
      ...ct.holes.map((h) => formatToPar(h.bestLeagueToPar, scoreNotation)),
      ct.bestBallNet,
      formatToPar(ct.bestBallToPar, scoreNotation),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Week_${wkEval.config.weekNumber}_${wkEval.config.courseName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyCodeSnippet = (text, label) => {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    triggerToast(`Copied ${label}.`);
  };

  const allLeaguePlayersFlat = useMemo(() => {
    const arr = [];
    teams.forEach((t) =>
      t.players.forEach((p) => arr.push({ ...p, teamId: t.id, teamName: t.name }))
    );
    return arr;
  }, [teams]);

  // Dynamic Latest TrackMan HCP per player from most recent uploaded scorecard
  const latestPlayerHcps = useMemo(() => {
    const map = {};
    const sorted = [...playerRounds].sort(
      (a, b) => (Number(b.weekNumber) || 0) - (Number(a.weekNumber) || 0) || (b.uploadedAt || 0) - (a.uploadedAt || 0)
    );
    sorted.forEach((rd) => {
      if (!rd.playerId || map[rd.playerId]) return;
      const raw = String(rd.trackmanHcp || '').trim();
      if (!raw) return;
      const m = raw.match(/(\+?\d+(?:\.\d+)?)/);
      if (m) {
        map[rd.playerId] = { hcp: m[1], weekNumber: Number(rd.weekNumber) || 0 };
      }
    });
    return map;
  }, [playerRounds]);

  // Selected Team Detail Data across all weeks (for combined Standings & Scores view)
  const selectedTeamHistory = useMemo(() => {
    if (!selectedTeamDetailId) return null;
    const teamObj = teams.find((t) => t.id === selectedTeamDetailId);
    if (!teamObj) return null;

    const weekCards = schedule.map((wkCfg) => {
      const wkEval = leagueState.evaluatedWeeks[wkCfg.weekNumber];
      const teamRow = wkEval?.teamResults.find((r) => r.teamId === selectedTeamDetailId);
      return {
        weekNumber: wkCfg.weekNumber,
        courseName: wkCfg.courseName,
        nineLabel: wkCfg.nineLabel,
        holesMeta: wkCfg.holes,
        teamRow,
      };
    });

    return { teamObj, weekCards };
  }, [selectedTeamDetailId, teams, schedule, leagueState]);

  // Individual Player Analytics for Stats Tab
  const playerStatsData = useMemo(() => {
    const targetWeeks = schedule
      .filter((wkCfg) => (statsScope === 'regular' ? wkCfg.stage === 'REGULAR' : true))
      .sort((a, b) => a.weekNumber - b.weekNumber);

    const rows = [];
    teams.forEach((team) => {
      team.players.forEach((player, pIdx) => {
        const role = pIdx === 0 ? 'P1' : 'P2';
        let roundsPlayed = 0;
        let totalGross = 0;
        let totalNet = 0;
        let totalPar = 0;
        let grossEagles = 0;
        let grossBirdies = 0;
        let grossPars = 0;
        let netEagles = 0;
        let netBirdies = 0;
        let netPars = 0;
        let totalHolesPlayed = 0;
        const roundEvalSnapshots = [];
        let holesContributed = 0;
        let soloCarries = 0;
        let totalTeamHoles = 0;
        let teamWins = 0;
        let teamShareDollars = 0;
        let indWins = 0;
        let ctpWins = 0;
        let ctpDollars = 0;
        let bestNetToPar = null;
        let bestGross = null;
        let hasGrossEagle = false;
        let hasNetEagle = false;
        let hasTripleBogey = false;
        let hasSnowman = false;
        let hasPar3Birdie = false;
        let hasUnderParNetRound = false;
        let hasEvenOrBetterGrossRound = false;
        let maxHoleGross = 0;
        const weeklyBreakdown = [];

        targetWeeks.forEach((wkCfg) => {
          const wkEval = leagueState.evaluatedWeeks[wkCfg.weekNumber];
          if (!wkEval) return;
          const tRes = wkEval.teamResults.find((r) => r.teamId === team.id);
          const pEval = role === 'P1' ? tRes?.p1Eval : tRes?.p2Eval;
          if (!pEval) return;

          roundsPlayed += 1;
          totalGross += pEval.totalGross;
          totalNet += pEval.totalLeagueNet;
          totalPar += pEval.totalPar;

          if (bestNetToPar === null || pEval.leagueToPar < bestNetToPar) {
            bestNetToPar = pEval.leagueToPar;
          }
          if (bestGross === null || pEval.totalGross < bestGross) {
            bestGross = pEval.totalGross;
          }

          let wkGrossBirdies = 0;
          let wkGrossEagles = 0;
          let wkNetBirdies = 0;
          let wkNetEagles = 0;

          if (pEval.leagueToPar < 0) hasUnderParNetRound = true;
          if (pEval.totalGross <= pEval.totalPar) hasEvenOrBetterGrossRound = true;

          pEval.holes.forEach((h) => {
            totalHolesPlayed += 1;
            const gToPar = h.gross - h.par;
            if (h.gross > maxHoleGross) maxHoleGross = h.gross;
            if (h.gross >= 8) hasSnowman = true;
            if (gToPar >= 3) hasTripleBogey = true;
            if (h.par === 3 && gToPar <= -1) hasPar3Birdie = true;

            if (gToPar <= -2) {
              grossEagles += 1;
              wkGrossEagles += 1;
              hasGrossEagle = true;
            } else if (gToPar === -1) {
              grossBirdies += 1;
              wkGrossBirdies += 1;
            } else if (gToPar === 0) {
              grossPars += 1;
            }

            if (h.leagueToPar <= -2) {
              netEagles += 1;
              wkNetEagles += 1;
              hasNetEagle = true;
            } else if (h.leagueToPar === -1) {
              netBirdies += 1;
              wkNetBirdies += 1;
            } else if (h.leagueToPar === 0) {
              netPars += 1;
            }
          });

          let wkContributed = null;
          let wkSolo = null;
          const teamComplete = tRes?.status === 'COMPLETE' && tRes.holes?.length > 0;
          if (teamComplete) {
            wkContributed = 0;
            wkSolo = 0;
            totalTeamHoles += tRes.holes.length;
            tRes.holes.forEach((combHole) => {
              if (combHole.carrier === role || combHole.carrier === 'TIE') {
                holesContributed += 1;
                wkContributed += 1;
              }
              if (combHole.carrier === role) {
                soloCarries += 1;
                wkSolo += 1;
              }
            });

          }

          const partnerEval = teamComplete ? (role === 'P1' ? tRes.p2Eval : tRes.p1Eval) : null;
          const isGoodFirst6 =
            pEval.holes.length >= 9 &&
            pEval.holes.slice(0, 6).reduce((sum, h) => sum + (Number(h.leagueToPar) || 0), 0) <= 1;
          roundEvalSnapshots.push({ holes: pEval.holes, partnerEval, isGoodFirst6 });

          if (wkEval.winningTeamIds.includes(team.id)) {
            teamWins += 1;
            teamShareDollars += Math.round(140 / wkEval.winningTeamIds.length / 2);
          }
          if (wkEval.winningIndividualPlayerIds.includes(player.id)) {
            indWins += 1;
          }
          if (wkEval.config.ctpPlayerId === player.id) {
            ctpWins += 1;
            ctpDollars += 60;
          }

          weeklyBreakdown.push({
            weekNumber: wkCfg.weekNumber,
            courseName: wkCfg.courseName,
            totalGross: pEval.totalGross,
            grossToPar: pEval.totalGross - pEval.totalPar,
            totalNet: pEval.totalLeagueNet,
            netToPar: pEval.leagueToPar,
            netBirdies: wkNetBirdies,
            netEagles: wkNetEagles,
            grossBirdies: wkGrossBirdies,
            grossEagles: wkGrossEagles,
            holesContributed: wkContributed,
            soloCarries: wkSolo,
            teamComplete,
          });
        });

        const overallNetToPar = roundsPlayed > 0 ? totalNet - totalPar : null;
        const overallGrossToPar = roundsPlayed > 0 ? totalGross - totalPar : null;
        const avgNet = roundsPlayed > 0 ? totalNet / roundsPlayed : null;
        const avgGross = roundsPlayed > 0 ? totalGross / roundsPlayed : null;
        const contribPct =
          totalTeamHoles > 0 ? Math.round((holesContributed / totalTeamHoles) * 100) : null;

        let tniIndex = null;
        if (roundsPlayed > 0 && totalHolesPlayed > 0) {
          const netToParPer9 = overallNetToPar / roundsPlayed;
          const scoringSub = Math.max(0, Math.min(100, 60 - netToParPer9 * 10));
          const birdiePlusRate = (netBirdies + netEagles * 2) / totalHolesPlayed;
          const birdieSub = Math.max(0, Math.min(100, (birdiePlusRate / 0.35) * 100));
          const floorRate = (netPars + netBirdies + netEagles) / totalHolesPlayed;
          const floorSub = Math.max(0, Math.min(100, floorRate * 100));
          const contribSub = contribPct !== null ? contribPct : 50;
          const raw100 = 0.4 * birdieSub + 0.3 * floorSub + 0.2 * contribSub + 0.1 * scoringSub;
          tniIndex = Math.round((1 + (raw100 / 100) * 9) * 10) / 10;
        }

        let sandbaggerIndex = null;
        let totalBadHoles = 0;
        let suspHolesTotal = 0;
        let suspBadHoles = 0;
        let normHolesTotal = 0;
        let normBadHoles = 0;
        let suspRatePct = 0;
        let normRatePct = 0;
        if (roundsPlayed > 0 && totalHolesPlayed > 0) {
          const avgGrossPerHole = Math.max(0, overallGrossToPar / totalHolesPlayed);
          const badThreshold = Math.max(1, Math.round(avgGrossPerHole + 1.0));
          roundEvalSnapshots.forEach((snap) => {
            snap.holes.forEach((h, hIdx) => {
              const gToPar = h.gross - h.par;
              const isBad = gToPar >= badThreshold;
              if (isBad) totalBadHoles += 1;
              const partnerSafe = Boolean(
                snap.partnerEval?.holes?.[hIdx] && snap.partnerEval.holes[hIdx].leagueToPar <= 0
              );
              const lateGoodRound = snap.isGoodFirst6 && hIdx >= 6;
              if (partnerSafe || lateGoodRound) {
                suspHolesTotal += 1;
                if (isBad) suspBadHoles += 1;
              } else {
                normHolesTotal += 1;
                if (isBad) normBadHoles += 1;
              }
            });
          });
          const suspRate = suspHolesTotal > 0 ? suspBadHoles / suspHolesTotal : 0;
          const normRate = normHolesTotal > 0 ? normBadHoles / normHolesTotal : 0;
          suspRatePct = Math.round(suspRate * 100);
          normRatePct = Math.round(normRate * 100);

          if (totalBadHoles === 0 || suspHolesTotal < 2 || normHolesTotal < 2) {
            sandbaggerIndex = 0.0;
          } else {
            const ratio = suspRate / Math.max(normRate, 0.05);
            sandbaggerIndex = Math.round(ratio * 10) / 10;
          }
        }

        const badges = [];
        if (hasGrossEagle || hasNetEagle) {
          badges.push({
            icon: '🦅',
            title: hasGrossEagle ? 'Eagle Club — Recorded a gross eagle' : 'Net Eagle — Recorded a net eagle',
            tone: 'bg-amber-100 border-amber-300 text-amber-900',
          });
        }
        if (hasPar3Birdie) {
          badges.push({
            icon: '💎',
            title: 'Par 3 Ace — Made a gross birdie (or better) on a Par 3',
            tone: 'bg-sky-100 border-sky-300 text-sky-900',
          });
        }
        if (netBirdies >= 5) {
          badges.push({
            icon: '🐦',
            title: `Birdie Machine — ${netBirdies} net birdies in this scope`,
            tone: 'bg-orange-100 border-orange-300 text-orange-900',
          });
        }
        if (hasUnderParNetRound) {
          badges.push({
            icon: '🔥',
            title: 'Under Par — Posted a net under-par 9-hole round',
            tone: 'bg-rose-100 border-rose-300 text-rose-900',
          });
        }
        if (hasEvenOrBetterGrossRound) {
          badges.push({
            icon: '⚡',
            title: 'Scratch Heat — Shot even par or better gross in a 9-hole round',
            tone: 'bg-indigo-100 border-indigo-300 text-indigo-900',
          });
        }
        if (teamWins >= 1) {
          badges.push({
            icon: '🏆',
            title: `Weekly Winner — Won ${teamWins} weekly low-round title${teamWins > 1 ? 's' : ''}`,
            tone: 'bg-yellow-100 border-yellow-300 text-yellow-900',
          });
        }
        if (ctpWins >= 1) {
          badges.push({
            icon: '🎯',
            title: `Pin Seeker — Won ${ctpWins} Closest-to-the-Pin challenge${ctpWins > 1 ? 's' : ''}`,
            tone: 'bg-emerald-100 border-emerald-300 text-emerald-900',
          });
        }
        if (contribPct !== null && contribPct >= 70) {
          badges.push({
            icon: '🪨',
            title: `Team Anchor — Contributed on ${contribPct}% of team holes`,
            tone: 'bg-slate-200 border-slate-300 text-slate-800',
          });
        }
        if (hasTripleBogey) {
          badges.push({
            icon: '💀',
            title: 'Triple Threat — Carded a triple bogey or worse on a hole',
            tone: 'bg-zinc-200 border-zinc-300 text-zinc-800',
          });
        }
        if (hasSnowman) {
          badges.push({
            icon: '⛄',
            title: `Snowman Club — Carded an ${maxHoleGross} on a single hole`,
            tone: 'bg-cyan-100 border-cyan-300 text-cyan-900',
          });
        }

        rows.push({
          playerId: player.id,
          playerName: player.name,
          officialHcp: latestPlayerHcps[player.id]?.hcp || player.hcp,
          tniIndex,
          sandbaggerIndex,
          totalBadHoles,
          suspHolesTotal,
          normHolesTotal,
          suspRatePct,
          normRatePct,
          teamId: team.id,
          teamName: team.name,
          roundsPlayed,
          totalGross,
          totalNet,
          totalPar,
          overallNetToPar,
          overallGrossToPar,
          avgNet,
          avgGross,
          bestNetToPar,
          bestGross,
          grossEagles,
          grossBirdies,
          grossPars,
          netEagles,
          netBirdies,
          netPars,
          holesContributed,
          soloCarries,
          totalTeamHoles,
          contribPct,
          teamWins,
          teamShareDollars,
          indWins,
          ctpWins,
          ctpDollars,
          totalWinnings: teamShareDollars + ctpDollars,
          badges,
          weeklyBreakdown,
        });
      });
    });

    return rows;
  }, [teams, schedule, leagueState, statsScope]);

  const filteredSortedPlayerStats = useMemo(() => {
    const q = statsSearch.trim().toLowerCase();
    const filtered = q
      ? playerStatsData.filter(
          (r) =>
            r.playerName.toLowerCase().includes(q) ||
            r.teamName.toLowerCase().includes(q)
        )
      : playerStatsData;

    const { key, dir } = statsSort;
    const mult = dir === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (key === 'playerName') {
        return a.playerName.localeCompare(b.playerName) * mult;
      }
      const va = a[key];
      const vb = b[key];
      if (va === null && vb === null) return a.playerName.localeCompare(b.playerName);
      if (va === null) return 1;
      if (vb === null) return -1;
      if (va !== vb) return (va - vb) * mult;
      return (a.overallNetToPar ?? 999) - (b.overallNetToPar ?? 999);
    });
  }, [playerStatsData, statsSearch, statsSort]);

  const finalIndividualsState = useMemo(() => {
    const wk10Cfg = schedule.find((s) => s.weekNumber === 10);
    const wk10Rounds = playerRounds.filter((r) => Number(r.weekNumber) === 10);
    const entries = finalIndividualsPaidIds
      .map((pid) => {
        const plMeta = allLeaguePlayersFlat.find((p) => p.id === pid);
        if (!plMeta) return null;
        const rd = wk10Rounds.find((r) => r.playerId === pid);
        const evalRes = rd
          ? evaluateFinalIndividualRound(rd, wk10Cfg?.holes, Boolean(plMeta.isNewJoinerLocked))
          : null;
        return {
          ...plMeta,
          evalRes,
          tieOrder: finalIndTieOrders[pid] || 999,
        };
      })
      .filter(Boolean);

    entries.sort((a, b) => {
      if (!a.evalRes && !b.evalRes) return a.name.localeCompare(b.name);
      if (!a.evalRes) return 1;
      if (!b.evalRes) return -1;
      if (a.evalRes.netToPar !== b.evalRes.netToPar) {
        return a.evalRes.netToPar - b.evalRes.netToPar;
      }
      if (a.tieOrder !== b.tieOrder) return a.tieOrder - b.tieOrder;
      return a.evalRes.totalGross - b.evalRes.totalGross;
    });

    const totalPot = finalIndividualsPaidIds.length * 20;
    const payouts = [
      Math.round(totalPot * 0.55),
      Math.round(totalPot * 0.3),
      Math.round(totalPot * 0.15),
    ];

    return { entries, totalPot, payouts };
  }, [schedule, playerRounds, finalIndividualsPaidIds, allLeaguePlayersFlat, finalIndTieOrders]);

  const statsLeaders = useMemo(() => {
    const active = playerStatsData.filter((r) => r.roundsPlayed > 0);
    if (active.length === 0) return null;
    const lowNet = [...active].sort(
      (a, b) => a.overallNetToPar - b.overallNetToPar || b.roundsPlayed - a.roundsPlayed
    )[0];
    const mostNetBirdies = [...active].sort(
      (a, b) => b.netBirdies + b.netEagles - (a.netBirdies + a.netEagles)
    )[0];
    const mostGrossBirdies = [...active].sort(
      (a, b) => b.grossBirdies + b.grossEagles - (a.grossBirdies + a.grossEagles)
    )[0];
    const topContrib = [...active]
      .filter((r) => r.totalTeamHoles > 0)
      .sort((a, b) => b.holesContributed - a.holesContributed || (b.contribPct ?? 0) - (a.contribPct ?? 0))[0];
    return { lowNet, mostNetBirdies, mostGrossBirdies, topContrib };
  }, [playerStatsData]);

  // Concise Week-by-Week Digest Trail for Upload Page (Latest Week Up Top)
  const weeklyDigestFeed = useMemo(() => {
    return [...schedule]
      .sort((a, b) => b.weekNumber - a.weekNumber)
      .map((wkCfg) => {
        const wkEval = leagueState.evaluatedWeeks[wkCfg.weekNumber];
        if (!wkEval) return null;
        const completed = wkEval.completedTeams || [];
        const ind = wkEval.individualLeaderboard || [];
        if (completed.length === 0 && ind.length === 0) return null;

        const bestTeam = completed[0] || null;
        const worstTeam = completed.length > 1 ? completed[completed.length - 1] : null;
        const worstInd = ind.length > 0 ? [...ind].sort((a, b) => b.totalGross - a.totalGross)[0] : null;

        const ctpPlayer = wkCfg.ctpPlayerId
          ? allLeaguePlayersFlat.find((p) => p.id === wkCfg.ctpPlayerId)
          : null;

        // Pick a fun highlight: highest single-hole blowup (>= 8), else gross eagle, else best individual net
        let highlight = null;
        let maxHole = { gross: 0, player: '', hole: 0 };
        let eagleHit = null;

        ind.forEach((pl) => {
          (pl.holes || []).forEach((h) => {
            if (h.gross > maxHole.gross) {
              maxHole = { gross: h.gross, player: pl.playerName, hole: h.holeNumber };
            }
            if (!eagleHit && h.gross - h.par <= -2) {
              eagleHit = `${pl.playerName} eagled H${h.holeNumber} (${h.gross})`;
            }
          });
        });

        if (maxHole.gross >= 8) {
          highlight = `${maxHole.player} carded a ${maxHole.gross} on H${maxHole.hole}`;
        } else if (eagleHit) {
          highlight = eagleHit;
        } else if (ind[0]) {
          highlight = `${ind[0].playerName} led individuals at ${formatToPar(ind[0].leagueToPar, 'standard')}`;
        }

        return {
          weekNumber: wkCfg.weekNumber,
          courseName: wkCfg.courseName,
          bestTeam,
          worstTeam,
          worstInd,
          ctpText: ctpPlayer
            ? `${ctpPlayer.name}${wkCfg.ctpDistance ? ` (${wkCfg.ctpDistance})` : ''}`
            : 'TBD',
          highlight,
        };
      })
      .filter(Boolean);
  }, [schedule, leagueState, allLeaguePlayersFlat]);

  const handleSortStats = (key) => {
    setStatsSort((prev) => {
      if (prev.key === key) {
        return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
      }
      const defaultAsc = key === 'playerName' || key === 'overallNetToPar' || key === 'overallGrossToPar' || key === 'avgNet' || key === 'avgGross';
      return { key, dir: defaultAsc ? 'asc' : 'desc' };
    });
  };

  const handleExportStatsCsv = () => {
    const headers = [
      'Player',
      'Team',
      'HCP',
      'Rounds',
      'Overall Net To Par',
      'Total Net',
      'Overall Gross To Par',
      'Total Gross',
      'Avg Net',
      'Avg Gross',
      'Net Birdies',
      'Net Eagles',
      'Gross Birdies',
      'Gross Eagles',
      'Holes Contributed',
      'Team Holes',
      'Contrib %',
      'Solo Carries',
      'Team Wins',
      'CTP Wins',
      'Winnings ($)',
    ];
    const rows = filteredSortedPlayerStats.map((r) => [
      `"${r.playerName}"`,
      `"${r.teamName}"`,
      r.officialHcp,
      r.roundsPlayed,
      r.overallNetToPar !== null ? formatToPar(r.overallNetToPar, scoreNotation) : '—',
      r.roundsPlayed > 0 ? r.totalNet : '—',
      r.overallGrossToPar !== null ? formatToPar(r.overallGrossToPar, scoreNotation) : '—',
      r.roundsPlayed > 0 ? r.totalGross : '—',
      r.avgNet !== null ? r.avgNet.toFixed(1) : '—',
      r.avgGross !== null ? r.avgGross.toFixed(1) : '—',
      r.netBirdies,
      r.netEagles,
      r.grossBirdies,
      r.grossEagles,
      r.holesContributed,
      r.totalTeamHoles,
      r.contribPct !== null ? `${r.contribPct}%` : '—',
      r.soloCarries,
      r.teamWins,
      r.ctpWins,
      r.totalWinnings,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Player_Stats_${statsScope}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ==========================================================================
  // RENDER TRACKMAN LIGHT-MODE UI
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#F4F6F9] text-[#1C232B] font-sans selection:bg-[#FF5500]/20 pb-16 overflow-x-hidden">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-white ${
              toast.type === 'error'
                ? 'border-red-300 text-red-700'
                : 'border-slate-200 text-[#1C232B]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#FF5500] shrink-0" />
            )}
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        </div>
      )}

      {/* TrackMan Signature Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-[#1A3C26] flex items-center justify-center shadow-xs border border-[#6E7843]/40">
                <CrossedClubsIcon className="w-6 h-6 text-white" />
                <SipOfSunshineSun className="w-4 h-4 absolute -top-1.5 -right-1.5 drop-shadow-xs" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-[#1C232B] leading-tight">
                  Thursday Night Invitational
                </h1>
                <div className="flex items-center gap-2 mt-0.5">
                  <select
                    value={viewingSeasonId}
                    onChange={(e) => handleSelectSeason(e.target.value)}
                    aria-label="Select Season"
                    className={`text-[11px] font-bold rounded-md px-1.5 py-0.5 border focus:outline-none focus:border-[#FF5500] ${
                      isViewingPastSeason
                        ? 'bg-amber-100 border-amber-300 text-amber-900'
                        : 'bg-slate-100 border-slate-200 text-[#1C232B]'
                    }`}
                  >
                    {seasonsMeta.seasons.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} {s.id === seasonsMeta.activeSeasonId ? '(Active)' : '(Past)'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

          </div>

          {/* 3 Clean Navigation Tabs */}
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <nav className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/80 overflow-x-auto max-w-full">
              {[
                { id: 'standings', label: 'Standings & Scores', icon: Trophy },
                { id: 'schedule', label: 'Schedule', icon: Calendar },
                { id: 'stats', label: 'Player Stats', icon: BarChart3 },
                { id: 'rules', label: 'Rules & Payouts', icon: BookOpen },
                { id: 'upload', label: 'Upload', icon: Upload },
                { id: 'commissioner', label: 'Commissioner Settings', icon: Settings, iconOnly: true },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    aria-label={tab.label}
                    title={tab.label}
                    className={`flex items-center gap-1.5 ${
                      tab.iconOnly ? 'px-2.5' : 'px-3'
                    } py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all ${
                      active
                        ? 'bg-[#FF5500] text-white shadow-xs'
                        : 'text-slate-600 hover:text-[#1C232B] hover:bg-white/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {!tab.iconOnly && <span>{tab.label}</span>}
                  </button>
                );
              })}
            </nav>

          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {isViewingPastSeason && (
          <div className="mb-5 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-bold text-amber-900">
              Viewing Archived Season: {viewingSeasonMeta?.name} (Read-Only)
            </div>
            <button
              onClick={() => handleSelectSeason(seasonsMeta.activeSeasonId)}
              className="px-3 py-1 rounded-lg bg-[#1C232B] text-white font-bold hover:bg-slate-800"
            >
              Return to Active Season
            </button>
          </div>
        )}
        {/* ================================================================
            TAB 1: PURE UPLOAD BUTTON (NO EXPLANATORY TEXT OR RULES)
           ================================================================ */}
        {activeTab === 'upload' && (
          <div className="min-h-[62vh] flex flex-col items-center justify-center gap-5">
            <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
              <div className="text-center space-y-1">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1C232B]">
                  Upload Scorecard Screenshot
                </h2>
                <p className="text-xs text-slate-500">
                  Forgot to join the TrackMan tournament? Pick your name &amp; week below so your round links to you and stays protected from future TrackMan syncs.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Player
                  </label>
                  <select
                    value={uploadTargetPlayerId}
                    onChange={(e) => setUploadTargetPlayerId(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#1C232B] focus:outline-none focus:border-[#FF5500]"
                  >
                    <option value="">Auto-Detect from Image</option>
                    {[...allLeaguePlayersFlat]
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name} ({pl.teamName})
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Week
                  </label>
                  <select
                    value={uploadTargetWeek}
                    onChange={(e) => setUploadTargetWeek(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#1C232B] focus:outline-none focus:border-[#FF5500]"
                  >
                    <option value="">Auto-Detect from Course</option>
                    {schedule.map((s) => (
                      <option key={s.weekNumber} value={s.weekNumber}>
                        Week {s.weekNumber} — {s.courseName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {isViewingPastSeason ? (
                <div className="text-center space-y-3 py-4">
                  <div className="text-sm font-extrabold text-[#1C232B]">
                    {viewingSeasonMeta?.name} is Archived
                  </div>
                  <p className="text-xs text-slate-500">
                    Scorecards can only be uploaded to the current active season.
                  </p>
                  <button
                    onClick={() => handleSelectSeason(seasonsMeta.activeSeasonId)}
                    className="px-4 py-2.5 rounded-xl bg-[#FF5500] text-white text-xs font-bold hover:bg-[#E04B00]"
                  >
                    Switch to Active Season
                  </button>
                </div>
              ) : (
                <>

              {/* Clean TrackMan Orange Upload Button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleInstantFilesUpload(e.target.files)}
              />

              <button
                type="button"
                disabled={isIngesting || isLoadingCloud}
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-6 px-6 rounded-2xl bg-[#FF5500] hover:bg-[#E04B00] active:scale-[0.99] text-white font-extrabold text-base sm:text-lg shadow-md shadow-orange-500/20 flex flex-col items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {isIngesting ? (
                  <>
                    <RefreshCw className="w-7 h-7 animate-spin" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-7 h-7" />
                    <span>Upload Scorecard</span>
                  </>
                )}
              </button>

              {/* Minimal Confirmation Receipt After Upload */}
              {lastUploadSummary && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold text-[#1C232B] truncate">
                      Week {lastUploadSummary.weekNumber} • {lastUploadSummary.courseName}
                    </div>
                    <div className="text-slate-600 truncate">
                      {lastUploadSummary.players.join(', ')}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedWeekView(lastUploadSummary.weekNumber);
                      setActiveTab('standings');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#1C232B] text-white font-bold shrink-0 hover:bg-slate-800"
                  >
                    View Scores
                  </button>
                </div>
              )}
                </>
              )}
            </div>

            {/* Concise Week-by-Week Digest Trail (Latest Week Up Top) */}
            {weeklyDigestFeed.length > 0 && (
              <div className="w-full max-w-2xl space-y-2.5 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                  Weekly Digest
                </div>
                {weeklyDigestFeed.map((wk) => (
                  <div
                    key={wk.weekNumber}
                    className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-xs font-extrabold text-[#1C232B]">
                        Week {wk.weekNumber} • {wk.courseName}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedWeekView(wk.weekNumber);
                          setActiveTab('standings');
                        }}
                        className="text-[11px] font-bold text-[#FF5500] hover:underline"
                      >
                        Full Week →
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                      <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Best Team</div>
                        <div className="font-bold text-[#1C232B] truncate">
                          {wk.bestTeam
                            ? `${wk.bestTeam.teamName} (${formatToPar(wk.bestTeam.bestBallToPar, 'standard')})`
                            : 'Pending'}
                        </div>
                      </div>
                      <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Worst Score</div>
                        <div className="font-semibold text-slate-700 truncate">
                          {wk.worstTeam
                            ? `${wk.worstTeam.teamName} (${formatToPar(wk.worstTeam.bestBallToPar, 'standard')})`
                            : wk.worstInd
                            ? `${wk.worstInd.playerName} (${wk.worstInd.totalGross})`
                            : '—'}
                        </div>
                      </div>
                      <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                        <div className="text-[10px] font-bold uppercase text-slate-400">Closest to Pin</div>
                        <div className="font-semibold text-[#1C232B] truncate">{wk.ctpText}</div>
                      </div>
                      <div className="bg-orange-50/70 border border-orange-100 rounded-lg px-2.5 py-1.5">
                        <div className="text-[10px] font-bold uppercase text-[#FF5500]">Highlight</div>
                        <div className="font-semibold text-[#1C232B] truncate" title={wk.highlight || ''}>
                          {wk.highlight || '—'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            TAB 2: COMBINED STANDINGS & HOLE-BY-HOLE SCORES
           ================================================================ */}
        {activeTab === 'standings' && (
          <div className="space-y-4">
            {/* Quick Section Jump Bar */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'standings-section', label: 'Standings' },
                { id: 'side-action-section', label: `Week ${selectedWeekView} Side Action` },
                { id: 'playoffs-section', label: 'Playoff Bracket' },
                ...(finalIndividualsState.entries.length > 0
                  ? [{ id: 'individuals-section', label: 'Final Individuals' }]
                  : []),
              ].map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() =>
                    document
                      .getElementById(sec.id)
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#FF5500] hover:text-[#FF5500] text-xs font-bold text-[#1C232B] shadow-2xs transition"
                >
                  {sec.label}
                </button>
              ))}
            </div>

            {/* 1. SEASON STANDINGS TABLE (CLICK ANY TEAM OR WEEK CELL TO DRILL IN) */}
            <div id="standings-section" className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-slate-200 bg-[#1C232B] text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CrossedClubsIcon className="w-4 h-4 text-[#FF922B]" />
                  <h2 className="text-sm sm:text-base font-extrabold tracking-tight">
                    League Standings
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-slate-300">
                  Top 8 Advance to Playoffs
                </span>
              </div>

              <div className="overflow-x-auto md:max-h-[72vh] md:overflow-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-2.5 w-10 sticky left-0 md:top-0 z-10 md:z-30 bg-slate-100">Pos</th>
                      <th className="py-2 px-3 sticky left-10 md:top-0 z-10 md:z-30 bg-slate-100 min-w-[165px] max-w-[205px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)]">Team</th>
                      <th className="py-2 pl-3 pr-4 text-right font-mono border-r-2 border-slate-300 md:sticky md:top-0 md:z-20 bg-slate-100">Total</th>
                      {[1, 2, 3, 4, 5, 6, 7].map((w) => (
                        <th key={w} className={`py-2 ${w === 1 ? 'pl-3.5 pr-2' : 'px-2'} text-center font-mono md:sticky md:top-0 md:z-20 bg-slate-100`}>
                          <button
                            onClick={() => setSelectedWeekView(w)}
                            className={`px-2 py-0.5 rounded transition ${
                              selectedWeekView === w
                                ? 'bg-[#FF5500] text-white'
                                : 'hover:bg-slate-200 text-slate-700'
                            }`}
                          >
                            W{w}
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {leagueState.standings.map((row, idx) => {
                      const inPlayoffs = idx < 8;
                      const isTeamSelected = selectedTeamDetailId === row.teamId;
                      return (
                        <React.Fragment key={row.teamId}>
                        {idx === 8 && (
                          <tr className="bg-orange-50/90 border-t-2 border-b-2 border-[#FF5500]">
                            <td colSpan={10} className="py-1.5 px-4 text-center">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF5500]">
                                ▲ Top 8 Playoff Cutline ▲
                              </span>
                            </td>
                          </tr>
                        )}
                        <tr
                          onClick={() =>
                            setSelectedTeamDetailId(isTeamSelected ? null : row.teamId)
                          }
                          className={`group cursor-pointer transition ${
                            isTeamSelected
                              ? 'bg-orange-50'
                              : inPlayoffs
                              ? 'bg-white hover:bg-slate-50'
                              : 'bg-slate-50 hover:bg-slate-100'
                          }`}
                        >
                          <td
                            className={`py-2 px-2.5 font-mono font-bold sticky left-0 z-10 ${
                              isTeamSelected
                                ? 'bg-orange-50'
                                : inPlayoffs
                                ? 'bg-white group-hover:bg-slate-50'
                                : 'bg-slate-50 group-hover:bg-slate-100'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] ${
                                inPlayoffs
                                  ? 'bg-[#FF5500]/15 text-[#FF5500] font-extrabold'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </td>
                          <td
                            className={`py-2 px-3 sticky left-10 z-10 min-w-[165px] max-w-[205px] shadow-[2px_0_4px_-2px_rgba(0,0,0,0.06)] ${
                              isTeamSelected
                                ? 'bg-orange-50'
                                : inPlayoffs
                                ? 'bg-white group-hover:bg-slate-50'
                                : 'bg-slate-50 group-hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-[#1C232B] text-xs sm:text-sm leading-tight truncate">
                                {row.teamName}
                              </span>
                              {isTeamSelected ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#FF5500] shrink-0" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 leading-tight mt-0.5 truncate">
                              {row.players[0]?.name} ({latestPlayerHcps[row.players[0]?.id]?.hcp || row.players[0]?.hcp}) &{' '}
                              {row.players[1]?.name} ({latestPlayerHcps[row.players[1]?.id]?.hcp || row.players[1]?.hcp})
                            </div>
                          </td>
                          <td className="py-2 pl-3 pr-4 text-right font-mono font-extrabold text-xs sm:text-sm text-[#FF5500] border-r-2 border-slate-200">
                            {row.regularRoundsCompleted > 0
                              ? formatToPar(row.cumulativeToPar, scoreNotation)
                              : '—'}
                          </td>
                          {[1, 2, 3, 4, 5, 6, 7].map((w) => {
                            const val = row.weeklyToPar[w];
                            const partialInfo = row.weeklyPartialInfo?.[w];
                            const wonWk = row.wonWeeks.includes(w);
                            return (
                              <td
                                key={w}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedWeekView(w);
                                  setSelectedTeamDetailId(row.teamId);
                                }}
                                className={`py-2 ${w === 1 ? 'pl-3.5 pr-2' : 'px-2'} text-center font-mono`}
                              >
                                {val === 'PARTIAL' ? (
                                  <span
                                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold cursor-help"
                                    title={`1 of 2 played — waiting on ${partialInfo?.missingPartner || 'partner'}`}
                                  >
                                    <span>{formatToPar(partialInfo?.toPar ?? 0, scoreNotation)}</span>
                                    <span className="text-[9px] font-extrabold px-1 rounded bg-amber-200/80 text-amber-900">
                                      1/2
                                    </span>
                                  </span>
                                ) : val !== undefined ? (
                                  <span
                                    className={`inline-block min-w-[28px] px-1.5 py-0.5 rounded font-bold ${
                                      wonWk
                                        ? 'bg-[#FF5500] text-white'
                                        : 'text-[#1C232B] hover:bg-slate-200'
                                    }`}
                                  >
                                    {formatToPar(val, scoreNotation)}
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                        {isTeamSelected && selectedTeamHistory && (
                          <tr className="bg-[#F4F6F9]">
                            <td colSpan={10} className="p-0 border-t border-b-2 border-[#FF5500]/30">
                              <div className="sticky left-0 w-[calc(100vw-2.25rem)] sm:w-[calc(100vw-3.25rem)] md:w-full p-3 sm:p-4 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="text-xs sm:text-sm font-extrabold text-[#1C232B]">
                                    {selectedTeamHistory.teamObj.name} — Hole-by-Hole Cards
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTeamDetailId(null);
                                    }}
                                    aria-label="Close team scorecard"
                                    className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1C232B]"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                {selectedTeamHistory.weekCards.filter(
                                  (wc) => wc.teamRow && wc.teamRow.status !== 'NOT_STARTED'
                                ).length === 0 ? (
                                  <div className="text-xs text-slate-500">
                                    No rounds posted yet for this team.
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    {selectedTeamHistory.weekCards
                                      .filter((wc) => wc.teamRow && wc.teamRow.status !== 'NOT_STARTED')
                                      .map((wc) => {
                                        const tr = wc.teamRow;
                                        return (
                                          <div
                                            key={wc.weekNumber}
                                            className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5"
                                          >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                              <div className="font-bold text-xs sm:text-sm text-[#1C232B]">
                                                Week {wc.weekNumber} • {wc.courseName} ({wc.nineLabel})
                                              </div>
                                              {tr.status === 'COMPLETE' ? (
                                                <div className="text-xs font-mono font-extrabold text-[#FF5500]">
                                                  Team Best Ball: {tr.bestBallNet} (
                                                  {formatToPar(tr.bestBallToPar, scoreNotation)})
                                                </div>
                                              ) : (
                                                <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded">
                                                  Waiting on {tr.missingPartner?.name}
                                                </span>
                                              )}
                                            </div>

                                            {(() => {
                                              const playerRows = [
                                                { evalObj: tr.p1Eval, role: 'P1' },
                                                { evalObj: tr.p2Eval, role: 'P2' },
                                              ].filter((x) => x.evalObj);
                                              const headerHoles = tr.holes?.length
                                                ? tr.holes
                                                : (playerRows[0]?.evalObj?.holes || []).map((h) => ({
                                                    holeNumber: h.holeNumber,
                                                    par: h.par,
                                                  }));

                                              return (
                                                <div className="space-y-1.5">
                                                  <div className="overflow-x-auto rounded-lg border border-slate-200">
                                                    <table className="w-full text-center border-collapse min-w-[680px] text-xs">
                                                      <thead>
                                                        <tr className="bg-[#1C232B] text-white text-[10px] font-mono">
                                                          <th className="py-1.5 px-2.5 text-left font-sans font-bold min-w-[130px] sticky left-0 bg-[#1C232B] z-10">
                                                            Player
                                                          </th>
                                                          {headerHoles.map((hh) => (
                                                            <th key={hh.holeNumber} className="py-1.5 px-1 min-w-[56px]">
                                                              <div className="font-bold">H{hh.holeNumber}</div>
                                                              <div className="text-[9px] text-slate-300 font-normal">
                                                                Par {hh.par}
                                                              </div>
                                                            </th>
                                                          ))}
                                                          <th className="py-1.5 px-2.5 text-right font-sans font-bold min-w-[82px]">
                                                            Total
                                                          </th>
                                                        </tr>
                                                      </thead>
                                                      <tbody className="divide-y divide-slate-200">
                                                        {playerRows.map(({ evalObj, role }) => (
                                                          <tr key={evalObj.playerId} className="bg-white">
                                                            <td className="py-2 px-2.5 text-left sticky left-0 bg-white z-10 border-r border-slate-200">
                                                              <div className="font-bold text-xs text-[#1C232B] truncate max-w-[140px]">
                                                                {evalObj.playerName}
                                                              </div>
                                                              <div className="text-[10px] font-mono text-slate-500">
                                                                Gr {evalObj.totalGross} •{' '}
                                                                <span className="font-bold text-[#FF5500]">
                                                                  Net {evalObj.totalLeagueNet}
                                                                </span>
                                                              </div>
                                                            </td>
                                                            {evalObj.holes.map((hEval, hIdx) => {
                                                              const combHole = tr.holes?.[hIdx];
                                                              const carried =
                                                                combHole &&
                                                                (combHole.carrier === role || combHole.carrier === 'TIE');
                                                              const netDiff = hEval.leagueNet - hEval.par;
                                                              return (
                                                                <td
                                                                  key={hEval.holeNumber}
                                                                  title={
                                                                    hEval.isOverridden
                                                                      ? 'Score overridden by Commissioner'
                                                                      : carried
                                                                      ? 'Counted toward Team Best Ball'
                                                                      : 'Not counted'
                                                                  }
                                                                  className={`p-1 border-r border-slate-100 align-middle transition ${
                                                                    hEval.isOverridden
                                                                      ? 'bg-red-50 ring-2 ring-inset ring-red-400'
                                                                      : carried
                                                                      ? 'bg-white'
                                                                      : 'bg-slate-50/70 opacity-45'
                                                                  }`}
                                                                >
                                                                  <div className="flex flex-col items-center gap-0.5">
                                                                    <div className="w-full flex items-center justify-between px-0.5 h-3">
                                                                      {hEval.isOverridden ? (
                                                                        <span className="text-[8px] font-extrabold px-1 rounded bg-red-100 text-red-700">
                                                                          OVR
                                                                        </span>
                                                                      ) : (
                                                                        <span />
                                                                      )}
                                                                      <TrackmanDotBadge holeEval={hEval} />
                                                                    </div>
                                                                    <GolfScoreShape
                                                                      score={hEval.gross}
                                                                      par={hEval.par}
                                                                    />
                                                                    {hEval.leagueNet !== hEval.gross ? (
                                                                      <div className="flex items-center gap-0.5 mt-0.5">
                                                                        <span className="font-mono text-[9px] font-bold text-slate-500">
                                                                          Net
                                                                        </span>
                                                                        <GolfScoreShape
                                                                          score={hEval.leagueNet}
                                                                          par={hEval.par}
                                                                          size="sm"
                                                                        />
                                                                      </div>
                                                                    ) : (
                                                                      <div className="h-5" />
                                                                    )}
                                                                  </div>
                                                                </td>
                                                              );
                                                            })}
                                                            <td className="py-2 px-2.5 text-right font-mono bg-slate-50/70">
                                                              <div className="text-[11px] text-slate-500">
                                                                Gr {evalObj.totalGross}
                                                              </div>
                                                              <div className="text-xs font-extrabold text-[#1C232B]">
                                                                Net {evalObj.totalLeagueNet}
                                                              </div>
                                                            </td>
                                                          </tr>
                                                        ))}
                                                        {tr.status === 'COMPLETE' && tr.holes?.length > 0 && (
                                                          <tr className="bg-slate-50 border-t-2 border-slate-300">
                                                            <td className="py-1.5 px-2.5 text-left font-extrabold text-[11px] text-[#1C232B] sticky left-0 bg-slate-50 z-10 border-r border-slate-200">
                                                              Team Best Ball
                                                            </td>
                                                            {tr.holes.map((ch) => (
                                                              <td
                                                                key={ch.holeNumber}
                                                                className="py-1.5 px-1 border-r border-slate-200/70 font-mono"
                                                              >
                                                                <div className="flex justify-center">
                                                                  <GolfScoreShape
                                                                    score={ch.bestLeagueNet}
                                                                    par={ch.par}
                                                                  />
                                                                </div>
                                                              </td>
                                                            ))}
                                                            <td className="py-1.5 px-2.5 text-right font-mono font-extrabold text-xs text-[#FF5500]">
                                                              {tr.bestBallNet} ({formatToPar(tr.bestBallToPar, scoreNotation)})
                                                            </td>
                                                          </tr>
                                                        )}
                                                      </tbody>
                                                    </table>
                                                  </div>
                                                  <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 px-1">
                                                    <span>
                                                      <strong className="text-[#1C232B]">White</strong> = Counted Ball (dimmed = not counted)
                                                    </span>
                                                    <span>
                                                      <strong className="text-emerald-700">Circle</strong> = Birdie/Eagle
                                                    </span>
                                                    <span>
                                                      <strong className="text-[#1C232B]">Plain</strong> = Par
                                                    </span>
                                                    <span>
                                                      <strong className="text-slate-700">Box</strong> = Bogey+
                                                    </span>
                                                  </div>
                                                </div>
                                              );
                                            })()}
                                          </div>
                                        );
                                      })}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. WEEKLY INDIVIDUAL NET & CLOSEST TO PIN + PLAYOFF BRACKET */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Individual Net & CTP */}
              <div id="side-action-section" className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#1C232B]">
                      Week {selectedWeekView} Side Action
                    </h3>
                    <select
                      value={selectedWeekView}
                      onChange={(e) => setSelectedWeekView(Number(e.target.value))}
                      aria-label="Select week for side action"
                      className="px-2 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-[#1C232B] focus:outline-none focus:border-[#FF5500]"
                    >
                      {schedule.map((s) => (
                        <option key={s.weekNumber} value={s.weekNumber}>
                          W{s.weekNumber}
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#FF5500]">
                    Team $140 • CTP $60
                  </span>
                </div>

                {/* CTP Winner Display */}
                {(() => {
                  const ctpPlayer = allLeaguePlayersFlat.find(
                    (p) => p.id === currentWeekEval?.config.ctpPlayerId
                  );
                  return (
                    <div
                      className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                        ctpPlayer
                          ? 'bg-orange-50 border-orange-200'
                          : 'bg-[#F4F6F9] border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <Target className="w-4 h-4 text-[#FF5500] shrink-0" />
                        <span className="font-bold text-[#1C232B] truncate">
                          Closest to Pin (H{currentWeekEval?.config.ctpHole})
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {ctpPlayer && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                            $60
                          </span>
                        )}
                        <span className="font-mono font-bold text-[#1C232B]">
                          {ctpPlayer?.name || 'TBD'}{' '}
                          {currentWeekEval?.config.ctpDistance
                            ? `(${currentWeekEval.config.ctpDistance})`
                            : ''}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                {/* Top Team Low Net */}
                <div className="space-y-2">
                  {currentWeekEval?.completedTeams.slice(0, 6).map((tm, idx) => {
                    const isWinner = currentWeekEval.winningTeamIds.includes(tm.teamId);
                    const perPlayer =
                      isWinner && currentWeekEval.winningTeamIds.length > 0
                        ? Math.round(140 / currentWeekEval.winningTeamIds.length / 2)
                        : 0;
                    return (
                      <div
                        key={tm.teamId}
                        className={`px-3 py-2 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                          isWinner
                            ? 'bg-orange-50 border-orange-200'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-[#1C232B] truncate">
                            #{idx + 1} {tm.teamName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {tm.p1Meta?.name} &amp; {tm.p2Meta?.name}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {isWinner && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                              ${perPlayer * 2} (${perPlayer} ea)
                            </span>
                          )}
                          <span className="font-mono font-extrabold text-[#FF5500]">
                            {formatToPar(tm.bestBallToPar, scoreNotation)} ({tm.bestBallNet})
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top-8 Playoff Bracket */}
              <div id="playoffs-section" className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <h3 className="text-sm font-extrabold text-[#1C232B]">
                    Playoff Bracket (Weeks 8–10)
                  </h3>
                  <span className="text-xs font-mono text-slate-500">
                    1st $450 • 2nd $350 • 3rd $230
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {/* QF */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Week 8 QF</div>
                    {leagueState.playoffs.qfMatches.map((m) => (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>{m.bay}</span>
                          {m.isTied && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                              Sudden Death
                            </span>
                          )}
                        </div>
                        {[
                          { tm: m.teamA, seed: m.seedA, sc: m.scoreA },
                          { tm: m.teamB, seed: m.seedB, sc: m.scoreB },
                        ].map(({ tm, seed, sc }, i) => {
                          const won = tm && m.winner?.teamId === tm.teamId;
                          return (
                            <div
                              key={i}
                              className={`px-2 py-1 rounded font-semibold flex items-center justify-between gap-1.5 ${
                                won
                                  ? 'bg-[#FF5500] text-white font-bold'
                                  : 'bg-white text-slate-700 border border-slate-200'
                              }`}
                            >
                              <span className="truncate">
                                #{seed} {tm?.teamName || 'TBD'}
                              </span>
                              {sc && (
                                <span
                                  className={`font-mono text-[10px] shrink-0 ${
                                    won ? 'text-white/95' : 'text-slate-500'
                                  }`}
                                >
                                  {formatToPar(sc.toPar, scoreNotation)} ({sc.net})
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* SF */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase text-slate-500">Week 9 SF</div>
                    {leagueState.playoffs.sfMatches.map((m) => (
                      <div
                        key={m.id}
                        className="p-2.5 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                          <span>{m.bay}</span>
                          {m.isTied && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                              Sudden Death
                            </span>
                          )}
                        </div>
                        {[
                          { tm: m.teamA, sc: m.scoreA },
                          { tm: m.teamB, sc: m.scoreB },
                        ].map(({ tm, sc }, i) => {
                          const won = tm && m.winner?.teamId === tm.teamId;
                          return (
                            <div
                              key={i}
                              className={`px-2 py-1.5 rounded font-semibold flex items-center justify-between gap-1.5 ${
                                won
                                  ? 'bg-[#FF5500] text-white font-bold'
                                  : 'bg-white text-slate-700 border border-slate-200'
                              }`}
                            >
                              <span className="truncate">{tm?.teamName || 'TBD'}</span>
                              {sc && (
                                <span
                                  className={`font-mono text-[10px] shrink-0 ${
                                    won ? 'text-white/95' : 'text-slate-500'
                                  }`}
                                >
                                  {formatToPar(sc.toPar, scoreNotation)} ({sc.net})
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Finals */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#FF5500]">
                      <SipOfSunshineSun className="w-4 h-4" />
                      <span>Week 10 Finals (18H)</span>
                    </div>
                    {[leagueState.playoffs.champMatch, leagueState.playoffs.thirdPlaceMatch].map(
                      (m) => (
                        <div
                          key={m.id}
                          className="p-2.5 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] font-bold text-[#1C232B]">
                            <span>{m.bay}</span>
                            {m.isTied && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-mono">
                                Sudden Death
                              </span>
                            )}
                          </div>
                          {[
                            { tm: m.teamA, sc: m.scoreA },
                            { tm: m.teamB, sc: m.scoreB },
                          ].map(({ tm, sc }, i) => {
                            const won = tm && m.winner?.teamId === tm.teamId;
                            return (
                              <div
                                key={i}
                                className={`px-2 py-1.5 rounded font-semibold flex items-center justify-between gap-1.5 ${
                                  won
                                    ? 'bg-[#1C232B] text-white font-bold'
                                    : 'bg-white text-slate-700 border border-slate-200'
                                }`}
                              >
                                <span className="truncate">{tm?.teamName || 'TBD'}</span>
                                {sc && (
                                  <span
                                    className={`font-mono text-[10px] shrink-0 ${
                                      won ? 'text-white/95' : 'text-slate-500'
                                    }`}
                                  >
                                    {formatToPar(sc.toPar, scoreNotation)} ({sc.net})
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. FINAL INDIVIDUALS TOURNAMENT STANDINGS (SHOWN WHEN PLAYERS ARE MARKED IN BY COMMISSIONER) */}
            {finalIndividualsState.entries.length > 0 && (
              <div id="individuals-section" className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1C232B]">
                      Final Week Individuals Tournament (9 Holes)
                    </h3>
                    <div className="text-xs text-slate-500">
                      $20/head buy-in (Venmo: <span className="font-mono font-bold text-[#1C232B]">@John-Suckow</span>) • 55% / 30% / 15% Payout • No Par 3 strokes, Plus HCP protected
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="px-2.5 py-1 rounded-lg bg-[#F4F6F9] border border-slate-200 font-bold text-[#1C232B]">
                      Pot: ${finalIndividualsState.totalPot} ({finalIndividualsPaidIds.length} in)
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 border border-orange-200 font-bold text-[#FF5500]">
                      1st ${finalIndividualsState.payouts[0]} • 2nd ${finalIndividualsState.payouts[1]} • 3rd ${finalIndividualsState.payouts[2]}
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                        <th className="py-2 px-3 w-12">Pos</th>
                        <th className="py-2 px-3">Player</th>
                        <th className="py-2 px-3 text-center font-mono">Gross (9H)</th>
                        <th className="py-2 px-3 text-center font-mono">Net (9H)</th>
                        <th className="py-2 px-3 text-right font-mono">To Par</th>
                        <th className="py-2 px-3 text-right font-mono">Payout / Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {finalIndividualsState.entries.map((ent, idx) => {
                        const isTiedWithNeighbor =
                          ent.evalRes &&
                          finalIndividualsState.entries.some(
                            (other, oIdx) =>
                              oIdx !== idx &&
                              other.evalRes &&
                              other.evalRes.netToPar === ent.evalRes.netToPar
                          );
                        const prize = idx < 3 && ent.evalRes ? finalIndividualsState.payouts[idx] : 0;
                        return (
                          <tr key={ent.id} className="bg-white hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-700">
                              {idx + 1}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="font-bold text-[#1C232B]">{ent.name}</span>
                              <span className="text-slate-400 ml-1.5">({ent.teamName})</span>
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono">
                              {ent.evalRes ? ent.evalRes.totalGross : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-center font-mono font-bold">
                              {ent.evalRes ? ent.evalRes.totalNet : '—'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-extrabold text-[#FF5500]">
                              {ent.evalRes ? formatToPar(ent.evalRes.netToPar, scoreNotation) : 'Pending'}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono">
                              <div className="flex items-center justify-end gap-2">
                                {isTiedWithNeighbor && idx < 4 && !finalIndTieOrders[ent.id] && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-[10px] font-bold text-amber-800">
                                    Sudden Death H10+
                                  </span>
                                )}
                                {prize > 0 ? (
                                  <span className="font-bold text-emerald-700">${prize}</span>
                                ) : (
                                  <span className="text-slate-400">—</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================
            TAB 3: PASSWORD-PROTECTED COMMISSIONER SECTION
           ================================================================ */}
        {/* ================================================================
            TAB: READ-ONLY LEAGUE SCHEDULE & COURSE SETTINGS
           ================================================================ */}
        {activeTab === 'schedule' && (() => {
          const todayStart = new Date();
          todayStart.setHours(0, 0, 0, 0);

          const parsePlayDate = (str) => {
            if (!str) return null;
            const parts = String(str).trim().split('/');
            if (parts.length !== 3) return null;
            const m = Number(parts[0]);
            const d = Number(parts[1]);
            const y = Number(parts[2]);
            if (!m || !d || !y) return null;
            return new Date(y, m - 1, d);
          };

          const sortedAll = [...schedule].sort((a, b) => a.weekNumber - b.weekNumber);
          const nextUpWeek = sortedAll.find((wk) => {
            const dt = parsePlayDate(wk.playDate);
            return !dt || dt >= todayStart;
          });
          const nextUpWeekNum = nextUpWeek?.weekNumber ?? null;

          const regularWeeks = sortedAll.filter((s) => s.stage === 'REGULAR');
          const playoffWeeks = sortedAll.filter((s) => s.stage !== 'REGULAR');

          const renderScheduleSection = (title, subtitle, rows) => {
            const pastRows = rows.filter((wk) => {
              const dt = parsePlayDate(wk.playDate);
              return Boolean(dt && dt < todayStart && wk.weekNumber !== nextUpWeekNum);
            });
            const visibleRows =
              showPastScheduleWeeks || pastRows.length === 0
                ? rows
                : rows.filter((wk) => {
                    const dt = parsePlayDate(wk.playDate);
                    return !(dt && dt < todayStart && wk.weekNumber !== nextUpWeekNum);
                  });

            return (
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-slate-200 bg-[#1C232B] text-white flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold tracking-tight">{title}</h2>
                  <div className="text-[11px] text-slate-300">{subtitle}</div>
                </div>
                <div className="flex items-center gap-2">
                  {pastRows.length > 0 && (
                    <button
                      onClick={() => setShowPastScheduleWeeks((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-bold text-slate-200 transition"
                    >
                      {showPastScheduleWeeks
                        ? `Hide ${pastRows.length} Completed`
                        : `Show ${pastRows.length} Completed`}
                    </button>
                  )}
                  <span className="text-xs font-mono text-[#FF5500] font-bold">
                    Thursdays • 8:00–11:00 PM
                  </span>
                </div>
              </div>

              <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-bold text-[#1C232B]">Standard Conditions:</span>
                <span>Easy Pins • No Wind • 8ft Gimmie • Hard Fairway • Medium Green • Stimp 9</span>
              </div>
              <div className="overflow-x-auto md:max-h-[72vh] md:overflow-auto">
                <table className="w-full text-left border-collapse min-w-[640px] text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Week</th>
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Date</th>
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Course</th>
                      <th className="py-2 px-2.5 text-center md:sticky md:top-0 md:z-20 bg-slate-100">Par 3 Challenge</th>
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Holes</th>
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Tee</th>
                      <th className="py-2 px-2.5 md:sticky md:top-0 md:z-20 bg-slate-100">Conditions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {visibleRows.map((wk) => {
                      const isPlayoff = wk.stage !== 'REGULAR';
                      const wkDate = parsePlayDate(wk.playDate);
                      const isNext = wk.weekNumber === nextUpWeekNum;
                      const isPast = Boolean(wkDate && wkDate < todayStart && !isNext);
                      const strike = isPast ? 'line-through text-slate-400' : '';
                      return (
                        <tr
                          key={wk.weekNumber}
                          className={
                            isNext
                              ? 'bg-orange-50/80 ring-2 ring-inset ring-[#FF5500]'
                              : isPast
                              ? 'bg-slate-50/70 text-slate-400'
                              : 'bg-white hover:bg-slate-50'
                          }
                        >
                          <td className="py-3 px-3 font-mono font-extrabold whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className={isPast ? 'line-through text-slate-400' : 'text-[#1C232B]'}>
                                Week {wk.weekNumber}
                              </span>
                              {isNext && (
                                <span className="px-1.5 py-0.5 rounded bg-[#FF5500] text-white text-[9px] font-extrabold uppercase tracking-wider">
                                  Next
                                </span>
                              )}
                            </div>
                          </td>
                          <td className={`py-3 px-3 whitespace-nowrap ${strike || 'text-slate-600'}`}>
                            <span className={isPast ? '' : 'font-semibold text-[#1C232B]'}>
                              {wk.dayOfWeek || 'Thursday'}
                            </span>
                            {wk.playDate ? (
                              <span className="ml-1.5 font-mono">{wk.playDate}</span>
                            ) : null}
                          </td>
                          <td className={`py-3 px-3 font-bold ${strike || 'text-[#1C232B]'}`}>
                            {wk.courseName}
                          </td>
                          <td className="py-3 px-3 text-center font-mono">
                            {!isPlayoff && wk.ctpHole ? (
                              <span className="px-2 py-0.5 rounded bg-orange-50 text-[#FF5500] border border-orange-200 font-bold">
                                H{wk.ctpHole}
                              </span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-slate-700 font-medium">
                            {wk.nineLabel}
                          </td>
                          <td className="py-3 px-3 font-semibold text-slate-700">
                            {wk.teeName}
                          </td>
                          <td className="py-3 px-3">
                            {(() => {
                              const diffs = [];
                              const pin = wk.pinLocation || 'Easy';
                              const wind = wk.wind || 'No Wind';
                              const gimmie = wk.gimmieDistance || '8 Feet';
                              const fw = wk.fairwayFirmness || 'Hard';
                              const gr = wk.greenFirmness || 'Medium';
                              const stimp = String(wk.greenStimp || '9');
                              if (pin !== 'Easy') diffs.push(`${pin} Pins`);
                              if (!/^no\s*wind$|^none$/i.test(wind)) diffs.push(wind);
                              if (!/^8\s*(feet|ft)$/i.test(gimmie)) diffs.push(`${gimmie} Gimmie`);
                              if (fw !== 'Hard') diffs.push(`${fw} FW`);
                              if (gr !== 'Medium') diffs.push(`${gr} Grn`);
                              if (stimp !== '9') diffs.push(`Stimp ${stimp}`);
                              return diffs.length > 0 ? (
                                <span className="inline-block px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-amber-900 font-semibold text-[11px]">
                                  {diffs.join(' • ')}
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[11px]">Standard</span>
                              );
                            })()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            );
          };

          return (
            <div className="space-y-6">
              {regularWeeks.length > 0 &&
                renderScheduleSection(
                  'TNI League — Best Ball, Net',
                  'Regular Season (Weeks 1–7) • TrackMan Stroke Play, Net',
                  regularWeeks
                )}
              {playoffWeeks.length > 0 &&
                renderScheduleSection(
                  'TNI Playoffs — Match Play, Net',
                  'Playoff Rounds (Weeks 8–10) • Top 8 Teams',
                  playoffWeeks
                )}

              {weeklyDigestFeed.length > 0 && (
                <div className="space-y-2.5 pt-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                    Weekly Digest
                  </div>
                  {weeklyDigestFeed.map((wk) => (
                    <div
                      key={wk.weekNumber}
                      className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                        <span className="text-xs font-extrabold text-[#1C232B]">
                          Week {wk.weekNumber} • {wk.courseName}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedWeekView(wk.weekNumber);
                            setActiveTab('standings');
                          }}
                          className="text-[11px] font-bold text-[#FF5500] hover:underline"
                        >
                          Full Week →
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Best Team</div>
                          <div className="font-bold text-[#1C232B] truncate">
                            {wk.bestTeam
                              ? `${wk.bestTeam.teamName} (${formatToPar(wk.bestTeam.bestBallToPar, 'standard')})`
                              : 'Pending'}
                          </div>
                        </div>
                        <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Worst Score</div>
                          <div className="font-semibold text-slate-700 truncate">
                            {wk.worstTeam
                              ? `${wk.worstTeam.teamName} (${formatToPar(wk.worstTeam.bestBallToPar, 'standard')})`
                              : wk.worstInd
                              ? `${wk.worstInd.playerName} (${wk.worstInd.totalGross})`
                              : '—'}
                          </div>
                        </div>
                        <div className="bg-[#F4F6F9] rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] font-bold uppercase text-slate-400">Closest to Pin</div>
                          <div className="font-semibold text-[#1C232B] truncate">{wk.ctpText}</div>
                        </div>
                        <div className="bg-orange-50/70 border border-orange-100 rounded-lg px-2.5 py-1.5">
                          <div className="text-[10px] font-bold uppercase text-[#FF5500]">Highlight</div>
                          <div className="font-semibold text-[#1C232B] truncate" title={wk.highlight || ''}>
                            {wk.highlight || '—'}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* ================================================================
            TAB 3: INDIVIDUAL PLAYER ANALYTICS & STATS
           ================================================================ */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            {/* Summary KPI Cards */}
            {statsLeaders && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Low Overall Net
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1C232B] truncate">
                      {statsLeaders.lowNet?.playerName}
                    </span>
                    <span className="text-lg font-mono font-black text-[#FF5500]">
                      {formatToPar(statsLeaders.lowNet?.overallNetToPar, scoreNotation)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {statsLeaders.lowNet?.teamName} • {statsLeaders.lowNet?.roundsPlayed} rds
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Most Net Birdies+
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1C232B] truncate">
                      {statsLeaders.mostNetBirdies?.playerName}
                    </span>
                    <span className="text-lg font-mono font-black text-[#FF5500]">
                      {(statsLeaders.mostNetBirdies?.netBirdies || 0) +
                        (statsLeaders.mostNetBirdies?.netEagles || 0)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {statsLeaders.mostNetBirdies?.netBirdies} birdies •{' '}
                    {statsLeaders.mostNetBirdies?.netEagles} eagles
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Most Gross Birdies+
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1C232B] truncate">
                      {statsLeaders.mostGrossBirdies?.playerName}
                    </span>
                    <span className="text-lg font-mono font-black text-[#1C232B]">
                      {(statsLeaders.mostGrossBirdies?.grossBirdies || 0) +
                        (statsLeaders.mostGrossBirdies?.grossEagles || 0)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {statsLeaders.mostGrossBirdies?.grossBirdies} birdies •{' '}
                    {statsLeaders.mostGrossBirdies?.grossEagles} eagles
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Top Team Contributor
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#1C232B] truncate">
                      {statsLeaders.topContrib?.playerName || '—'}
                    </span>
                    <span className="text-lg font-mono font-black text-[#FF5500]">
                      {statsLeaders.topContrib
                        ? `${statsLeaders.topContrib.holesContributed}/${statsLeaders.topContrib.totalTeamHoles}`
                        : '—'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {statsLeaders.topContrib
                      ? `${statsLeaders.topContrib.contribPct}% holes • ${statsLeaders.topContrib.soloCarries} solo`
                      : 'No completed team rounds'}
                  </div>
                </div>
              </div>
            )}

            {/* Main Individual Stats Table */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-slate-200 bg-[#1C232B] text-white flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                    Individual Player Stats
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs font-bold">
                    <button
                      onClick={() => setStatsScope('regular')}
                      className={`px-2.5 py-1 rounded-md transition ${
                        statsScope === 'regular'
                          ? 'bg-[#FF5500] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Regular (W1–W7)
                    </button>
                    <button
                      onClick={() => setStatsScope('all')}
                      className={`px-2.5 py-1 rounded-md transition ${
                        statsScope === 'all'
                          ? 'bg-[#FF5500] text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      All Weeks
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={statsSearch}
                      onChange={(e) => setStatsSearch(e.target.value)}
                      placeholder="Filter player or team..."
                      className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#FF5500] w-44"
                    />
                  </div>

                  <button
                    onClick={handleExportStatsCsv}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FF5500]" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto md:max-h-[72vh] md:overflow-auto">
                <table className="w-full text-left border-collapse min-w-[920px]">
                  <thead>
                    <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                      <th className="py-2 px-3 w-9 md:sticky md:top-0 md:z-20 bg-slate-100">#</th>
                      {[
                        { key: 'playerName', label: 'Player', align: 'text-left', tip: 'Player name, official TrackMan handicap, and team' },
                        {
                          key: 'tniIndex',
                          label: 'TNI Index',
                          align: 'text-center',
                          hasHelp: true,
                          helpTitle: 'TNI Index (1.0–10.0)',
                          helpBody: '2-Man Best Ball Net rating: 40% Net Birdie/Eagle Rate, 30% Net Par+ Consistency, 20% Team Hole Contribution, 10% Overall Net vs Par.',
                          tip: 'Proprietary 1.0–10.0 Best Ball Net rating: 40% Net Birdie/Eagle Rate + 30% Net Par+ Consistency + 20% Team Hole Contribution + 10% Overall Net vs Par.',
                        },
                        {
                          key: 'sandbaggerIndex',
                          label: 'Sandbagger Index',
                          align: 'text-center',
                          hasHelp: true,
                          helpTitle: 'Sandbagger Index (Xx)',
                          helpBody: 'How many times more often a player blows up when Partner has Net Par+ or on H7–9 of a good round vs. normal holes (scaled: +1 for 0–8 HCP, +2 for 9–18, +3 for 19+). ≤1.0x = Green, 1.1–1.2x = White, >1.2x = Red.',
                          tip: 'Sandbagger Index (Xx): How much more often a player blows up in safe/late spots vs. normal holes.',
                        },
                        { key: 'overallNetToPar', label: 'Score', align: 'text-right', tip: 'Cumulative league net score to par (with gross score to par below)' },
                        { key: 'roundsPlayed', label: 'Rounds', align: 'text-center', tip: 'Total 9-hole rounds played in the selected scope' },
                        { key: 'netBirdies', label: 'Birdies', align: 'text-center', tip: 'Net birdies across played rounds (with gross birdies below)' },
                        { key: 'netEagles', label: 'Eagles', align: 'text-center', tip: 'Net eagles across played rounds (with gross eagles below)' },
                        { key: 'holesContributed', label: 'Holes Contributed', align: 'text-center', tip: 'Holes where this player counted for or tied the team best-ball score' },
                        { key: 'soloCarries', label: 'Solo Carries', align: 'text-center', tip: 'Holes where this player beat their partner outright for best ball' },
                        { key: 'ctpDollars', label: 'CTP', align: 'text-right', tip: 'Closest-to-the-Pin money earned ($60 per win)' },
                        { key: 'teamShareDollars', label: 'Weekly Low Rd ($)', align: 'text-right', tip: 'Weekly Team Low-Round money earned ($70 per win, split on ties)' },
                      ].map((col) => {
                        const isSorted = statsSort.key === col.key;
                        return (
                          <th key={col.key} className={`py-2 px-2.5 ${col.align} md:sticky md:top-0 md:z-20 bg-slate-100`} title={col.tip}>
                            <div className="inline-flex items-center gap-1 relative">
                              <button
                                onClick={() => handleSortStats(col.key)}
                                title={col.tip}
                                className={`inline-flex items-center gap-1 hover:text-[#FF5500] transition ${
                                  isSorted ? 'text-[#FF5500] font-extrabold' : ''
                                }`}
                              >
                                <span className="border-b border-dotted border-slate-400">{col.label}</span>
                                <ArrowUpDown className="w-3 h-3 opacity-70" />
                              </button>
                              {col.hasHelp && (
                                <span className="relative group/tip inline-flex items-center">
                                  <HelpCircle className="w-3.5 h-3.5 text-slate-400 hover:text-[#FF5500] cursor-help" />
                                  <span className="hidden group-hover/tip:block absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-30 w-60 p-2.5 rounded-xl bg-[#1C232B] text-white text-[10px] font-normal normal-case tracking-normal text-left shadow-lg leading-relaxed pointer-events-none">
                                    <span className="font-bold text-[#FF922B] block mb-0.5">
                                      {col.helpTitle}
                                    </span>
                                    {col.helpBody}
                                  </span>
                                </span>
                              )}
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 text-xs">
                    {filteredSortedPlayerStats.map((row, idx) => {
                      const isExpanded = selectedStatPlayerId === row.playerId;
                      return (
                        <React.Fragment key={row.playerId}>
                          <tr
                            onClick={() =>
                              setSelectedStatPlayerId(isExpanded ? null : row.playerId)
                            }
                            className={`cursor-pointer transition ${
                              isExpanded
                                ? 'bg-orange-50/90'
                                : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2 px-3 font-mono font-bold text-slate-500">
                              {idx + 1}
                            </td>
                            <td className="py-2 px-2.5">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-[#1C232B] text-xs sm:text-sm">
                                  {row.playerName}
                                </span>
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                  {row.officialHcp}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5 text-[#FF5500]" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500">{row.teamName}</div>
                              {row.badges?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {row.badges.map((b, bIdx) => (
                                    <span
                                      key={bIdx}
                                      title={b.title}
                                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full border text-[11px] cursor-help ${b.tone}`}
                                    >
                                      {b.icon}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-2.5 text-center font-mono">
                              {row.tniIndex !== null ? (
                                <span
                                  className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md font-extrabold text-xs border ${
                                    row.tniIndex >= 7.0
                                      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                      : row.tniIndex >= 4.5
                                      ? 'bg-white text-slate-700 border-slate-200'
                                      : 'bg-red-100 text-red-700 border-red-200'
                                  }`}
                                >
                                  {row.tniIndex.toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-2 px-2.5 text-center font-mono">
                              {row.sandbaggerIndex !== null ? (
                                <div>
                                  <span
                                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md font-extrabold text-xs border ${
                                      row.sandbaggerIndex > 1.2 && row.totalBadHoles >= 3
                                        ? 'bg-red-100 text-red-700 border-red-200'
                                        : row.sandbaggerIndex <= 1.0
                                        ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                                        : 'bg-white text-slate-700 border-slate-200'
                                    }`}
                                  >
                                    {row.sandbaggerIndex.toFixed(1)}x
                                  </span>
                                  {row.suspHolesTotal < 2 || row.normHolesTotal < 2 ? (
                                    <div className="text-[10px] text-slate-400 mt-0.5">need data</div>
                                  ) : row.totalBadHoles > 0 && row.totalBadHoles < 3 ? (
                                    <div className="text-[10px] text-slate-400 mt-0.5">low sample</div>
                                  ) : null}
                                </div>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-2 px-2.5 text-right font-mono">
                              {row.roundsPlayed > 0 ? (
                                <div>
                                  <span className="font-extrabold text-sm text-[#FF5500]">
                                    {formatToPar(row.overallNetToPar, scoreNotation)}
                                  </span>
                                  <div className="text-[10px] text-slate-500">
                                    Gross {formatToPar(row.overallGrossToPar, scoreNotation)}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-slate-700">
                              {row.roundsPlayed}
                            </td>
                            <td className="py-3 px-3 text-center font-mono">
                              <div>
                                <span className="font-extrabold text-sm text-[#1C232B]">
                                  {row.netBirdies}
                                </span>
                                <div className="text-[10px] text-slate-500">
                                  Gross {row.grossBirdies}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center font-mono">
                              <div>
                                <span className="font-extrabold text-sm text-[#1C232B]">
                                  {row.netEagles}
                                </span>
                                <div className="text-[10px] text-slate-500">
                                  Gross {row.grossEagles}
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center font-mono">
                              {row.totalTeamHoles > 0 ? (
                                <div>
                                  <span className="font-bold text-[#1C232B]">
                                    {row.holesContributed}/{row.totalTeamHoles}
                                  </span>
                                  <div className="text-[10px] text-slate-500">
                                    {row.contribPct}%
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-300">—</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-slate-700">
                              {row.totalTeamHoles > 0 ? row.soloCarries : '—'}
                            </td>
                            <td
                              className="py-3 px-3 text-right font-mono font-bold text-emerald-700"
                              title={`${row.ctpWins} CTP win${row.ctpWins === 1 ? '' : 's'} ($60 each)`}
                            >
                              ${row.ctpDollars}
                            </td>
                            <td
                              className="py-3 px-3 text-right font-mono font-bold text-emerald-700"
                              title={`${row.teamWins} Team Low-Round win${row.teamWins === 1 ? '' : 's'}`}
                            >
                              ${row.teamShareDollars}
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-[#F4F6F9]">
                              <td colSpan={12} className="px-6 py-4">
                                {row.weeklyBreakdown.length === 0 ? (
                                  <div className="text-xs text-slate-500">
                                    No rounds posted in this scope yet.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                    {row.weeklyBreakdown.map((wb) => (
                                      <div
                                        key={wb.weekNumber}
                                        className="bg-white border border-slate-200 rounded-xl p-3 space-y-1.5"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="font-bold text-xs text-[#1C232B]">
                                            Week {wb.weekNumber} • {wb.courseName}
                                          </span>
                                          <span className="font-mono font-extrabold text-xs text-[#FF5500]">
                                            Net {wb.totalNet} ({formatToPar(wb.netToPar, scoreNotation)})
                                          </span>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-600">
                                          <span>
                                            Gross {wb.totalGross} ({formatToPar(wb.grossToPar, scoreNotation)})
                                          </span>
                                          <span>•</span>
                                          <span>Net Birdies: {wb.netBirdies}{wb.netEagles > 0 ? ` (+${wb.netEagles}E)` : ''}</span>
                                          <span>•</span>
                                          <span>Gross Birdies: {wb.grossBirdies}{wb.grossEagles > 0 ? ` (+${wb.grossEagles}E)` : ''}</span>
                                        </div>
                                        <div className="text-[11px] font-mono text-slate-500">
                                          {wb.teamComplete
                                            ? `Holes Contributed: ${wb.holesContributed}/9 (${wb.soloCarries} solo)`
                                            : 'Team round partial (partner pending)'}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB: RULES & PAYOUTS (CONCISE & READABLE)
           ================================================================ */}
        {activeTab === 'rules' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C232B] border-b border-slate-200 pb-2">
                Format &amp; Schedule
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <li><strong>When:</strong> Thursdays, 8:00–11:00 PM (9-hole rounds; Week 10 Finals are 18 holes).</li>
                <li><strong>Regular Season (W1–W7):</strong> 2-man best-ball net stroke play. Top 8 teams advance.</li>
                <li><strong>Playoffs (W8–W10):</strong> Best-ball net match play in person against your opponent.</li>
                <li><strong>TrackMan Setup:</strong> Scan the bay QR code with the TrackMan app; ignore the in-app leaderboard (league rules are applied here).</li>
                <li><strong>No Subs &amp; Makeups:</strong> Subs aren&apos;t allowed. Make up missed rounds Mon–Thu mornings at Golf Lounge 18 (mention league makeup) or email <span className="font-mono">coleman@golflounge18.com</span> / <span className="font-mono">Adler@golflounge18.com</span>.</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C232B] border-b border-slate-200 pb-2">
                Handicaps, Caps &amp; Penalties
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <li><strong>Stroke Caps:</strong> 0 strokes on Par 3s • Max 1 stroke on Par 4s • Max 2 strokes on Par 5s.</li>
                <li><strong>Plus Handicaps:</strong> Never lose strokes.</li>
                <li><strong>New Joiners:</strong> Receive 0 strokes until established on TrackMan.</li>
                <li><strong>Prior-Season Winners:</strong> Lose 1 stroke/week on their easiest stroked hole (never pushing into plus territory).</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C232B] border-b border-slate-200 pb-2">
                Tiebreakers
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <li><strong>Weekly Best Net:</strong> Best net team score on the #1 Stroke Index hole, then #2, etc.</li>
                <li><strong>Playoff Seeding:</strong> Best net team score in Week 7 on the #1 Stroke Index hole, then #2, etc.</li>
                <li><strong>Playoff Matches:</strong> Sudden-death extra holes continuing to the next hole (wrapping to Hole 1 after 18).</li>
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C232B] border-b border-slate-200 pb-2">
                Payouts &amp; Final Week Individuals
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                <li><strong>Weekly (W1–W7):</strong> Best Team Net <strong>$140</strong> • Closest to Pin <strong>$60</strong> (must land on green 1st shot; completed by Thursday).</li>
                <li><strong>Season Playoffs:</strong> 1st <strong>$450</strong> • 2nd <strong>$350</strong> • 3rd <strong>$230</strong> (+ trophy engraving).</li>
                <li><strong>Final Week Individuals (Optional):</strong> $20/head (Venmo <span className="font-mono font-bold">@John-Suckow</span> before round). 9-hole net (Par 3 = 0 strokes, plus HCPs protected). Pays <strong>55% / 30% / 15%</strong>; ties play sudden death on Hole 10+.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'commissioner' && (
          <div>
            {!isAdminUnlocked ? (
              /* Password Lock Screen */
              <div className="min-h-[60vh] flex items-center justify-center">
                <form
                  onSubmit={handleUnlockAdmin}
                  className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#1C232B] text-white flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6 text-[#FF5500]" />
                  </div>
                  <div className="text-center">
                    <h2 className="text-lg font-extrabold text-[#1C232B]">Commissioner Access</h2>
                  </div>

                  <div>
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        setPinError(false);
                      }}
                      placeholder="Enter Commissioner Password"
                      className="w-full bg-[#F4F6F9] border border-slate-300 rounded-xl px-4 py-3 text-center font-mono text-base font-bold text-[#1C232B] focus:outline-none focus:border-[#FF5500]"
                    />
                    {pinError && (
                      <p className="text-xs text-red-600 font-semibold text-center mt-1.5">
                        Incorrect password.
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white font-bold text-sm transition"
                  >
                    Unlock Commissioner Tools
                  </button>
                </form>
              </div>
            ) : (
              /* Unlocked Commissioner Console */
              <div className="space-y-6">
                {/* Admin Header & Sub-Tabs */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'rounds', label: 'Weekly Scores & Import', icon: Edit3 },
                      { id: 'teams', label: 'Teams & Roster', icon: Users },
                      { id: 'schedule', label: 'Schedule & Courses', icon: Calendar },
                      { id: 'engine', label: 'Rules & Password', icon: Code2 },
                    ].map((st) => {
                      const Icon = st.icon;
                      return (
                        <button
                          key={st.id}
                          onClick={() => setAdminSubTab(st.id)}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                            adminSubTab === st.id
                              ? 'bg-[#1C232B] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#FF5500]" />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    {!isViewingPastSeason && (
                      <button
                        onClick={() => {
                          const yr = new Date().getFullYear() + 1;
                          setNewSeasonDraft({
                            name: `${yr} Season`,
                            carryOverTeams: true,
                            applyWinnerPenalty: true,
                          });
                          setNewSeasonModalOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-xs font-bold text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Season</span>
                      </button>
                    )}
                    <button
                      onClick={() => setConfirmResetModal(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-bold text-red-700"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Season</span>
                    </button>
                    <button
                      onClick={() => setIsAdminUnlocked(false)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Lock</span>
                    </button>
                  </div>
                </div>

                {/* ADMIN SUB-TAB 1: MANAGE TEAMS, PLAYERS & TRACKMAN USERNAMES (SPREADSHEET VIEW) */}
                {adminSubTab === 'teams' && (
                  <div className="space-y-4">
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                      <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#1C232B]">
                            Teams, Dynamic HCP &amp; TrackMan Mapping ({teams.length} Teams)
                          </h3>
                          <p className="text-xs text-slate-500">
                            Latest HCP updates from each player&apos;s newest scorecard. Use <strong>New Joiner Lock</strong> to hold new players at 0 strokes going forward, or <strong>Prior Winner Penalty</strong> (-1/wk) for defending champs.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={async () => {
                              setTeams(INITIAL_TEAMS);
                              if (db && user) {
                                await setDoc(
                                  doc(db, 'artifacts', appId, 'public', 'data', 'league_config', viewingSeasonId),
                                  { teams: INITIAL_TEAMS, updatedAt: Date.now() },
                                  { merge: true }
                                );
                              }
                              triggerToast('Loaded official TrackMan roster.');
                            }}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#1C232B]"
                          >
                            Load TrackMan Roster
                          </button>
                          <button
                            onClick={() => setNewTeamModalOpen(true)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold shadow-xs"
                          >
                            <UserPlus className="w-4 h-4" />
                            <span>Add Team</span>
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[920px] text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                              <th className="py-2.5 px-3">Team</th>
                              <th className="py-2.5 px-3">Player</th>
                              <th className="py-2.5 px-3 text-center">Latest HCP</th>
                              <th className="py-2.5 px-3">TrackMan Aliases</th>
                              <th className="py-2.5 px-3 text-center">New Joiner Lock</th>
                              <th className="py-2.5 px-3 text-center">Prior Winner Penalty</th>
                              <th className="py-2.5 px-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {teams.map((tm) => {
                              const isEditingThis = editingTeamDraft?.id === tm.id;
                              const stRow = leagueState.standings.find((s) => s.teamId === tm.id);

                              if (isEditingThis) {
                                return (
                                  <tr key={tm.id} className="bg-orange-50/70">
                                    <td colSpan={7} className="p-4">
                                      <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                          <label className="font-bold text-slate-700 w-24">Team Name</label>
                                          <input
                                            type="text"
                                            value={editingTeamDraft.name}
                                            onChange={(e) =>
                                              setEditingTeamDraft({ ...editingTeamDraft, name: e.target.value })
                                            }
                                            className="flex-1 max-w-sm bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-bold text-[#1C232B]"
                                          />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                          {editingTeamDraft.players.map((pl, pIdx) => (
                                            <div key={pl.id} className="p-3 rounded-lg bg-white border border-slate-200 space-y-2">
                                              <div className="font-bold text-[#FF5500]">Player {pIdx + 1}</div>
                                              <div className="grid grid-cols-3 gap-2">
                                                <input
                                                  type="text"
                                                  placeholder="Player Name"
                                                  value={pl.name}
                                                  onChange={(e) => {
                                                    const nextPlayers = [...editingTeamDraft.players];
                                                    nextPlayers[pIdx] = { ...pl, name: e.target.value };
                                                    setEditingTeamDraft({ ...editingTeamDraft, players: nextPlayers });
                                                  }}
                                                  className="col-span-2 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
                                                />
                                                <input
                                                  type="text"
                                                  placeholder="Seed HCP"
                                                  value={pl.hcp}
                                                  onChange={(e) => {
                                                    const nextPlayers = [...editingTeamDraft.players];
                                                    nextPlayers[pIdx] = { ...pl, hcp: e.target.value };
                                                    setEditingTeamDraft({ ...editingTeamDraft, players: nextPlayers });
                                                  }}
                                                  className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-center"
                                                />
                                              </div>
                                              <input
                                                type="text"
                                                placeholder="TrackMan aliases (comma-separated)"
                                                value={(pl.aliases || []).join(', ')}
                                                onChange={(e) => {
                                                  const nextAliases = e.target.value
                                                    .split(',')
                                                    .map((s) => s.trim().toUpperCase())
                                                    .filter(Boolean);
                                                  const nextPlayers = [...editingTeamDraft.players];
                                                  nextPlayers[pIdx] = { ...pl, aliases: nextAliases };
                                                  setEditingTeamDraft({ ...editingTeamDraft, players: nextPlayers });
                                                }}
                                                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px]"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                        <div className="flex justify-end gap-2">
                                          <button
                                            onClick={() => setEditingTeamDraft(null)}
                                            className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-700 font-bold"
                                          >
                                            Cancel
                                          </button>
                                          <button
                                            onClick={handleSaveTeamMapping}
                                            className="flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#FF5500] text-white font-bold"
                                          >
                                            <Save className="w-3.5 h-3.5" />
                                            <span>Save Mapping</span>
                                          </button>
                                        </div>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              }

                              return tm.players.map((pl, pIdx) => {
                                const dynHcp = latestPlayerHcps[pl.id];
                                return (
                                  <tr key={pl.id} className="bg-white hover:bg-slate-50">
                                    {pIdx === 0 && (
                                      <td
                                        rowSpan={tm.players.length}
                                        className="py-2.5 px-3 font-extrabold text-[#1C232B] align-middle border-r border-slate-100"
                                      >
                                        {tm.name}
                                      </td>
                                    )}
                                    <td className="py-2.5 px-3 font-semibold text-[#1C232B]">
                                      {pl.name}
                                    </td>
                                    <td className="py-2.5 px-3 text-center font-mono">
                                      <span className="font-bold text-[#1C232B]">
                                        {dynHcp ? dynHcp.hcp : pl.hcp}
                                      </span>
                                      {dynHcp && (
                                        <span className="ml-1 text-[10px] px-1 py-0.5 rounded bg-slate-100 text-slate-500">
                                          W{dynHcp.weekNumber}
                                        </span>
                                      )}
                                    </td>
                                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                                      {(pl.aliases || []).join(', ')}
                                    </td>
                                    <td className="py-2.5 px-3 text-center">
                                      <button
                                        onClick={() => handleToggleNewJoinerLock(tm.id, pl.id)}
                                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold transition ${
                                          pl.isNewJoinerLocked
                                            ? 'bg-amber-100 border-amber-300 text-amber-800'
                                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                                        }`}
                                        title="Hold new joiner at 0 strokes until TrackMan HCP is established"
                                      >
                                        {pl.isNewJoinerLocked ? 'Locked (0)' : 'Active'}
                                      </button>
                                    </td>
                                    {pIdx === 0 && (
                                      <td
                                        rowSpan={tm.players.length}
                                        className="py-2.5 px-3 text-center align-middle border-l border-slate-100"
                                      >
                                        <div className="inline-flex items-center gap-1">
                                          <button
                                            onClick={() => handleAdjustTeamManualWins(tm.id, -1)}
                                            className="w-5 h-5 rounded bg-slate-100 border border-slate-300 flex items-center justify-center font-bold"
                                          >
                                            -
                                          </button>
                                          <span className="font-mono font-bold w-5 text-center">
                                            {stRow?.activePriorWins || 0}
                                          </span>
                                          <button
                                            onClick={() => handleAdjustTeamManualWins(tm.id, 1)}
                                            className="w-5 h-5 rounded bg-slate-100 border border-slate-300 flex items-center justify-center font-bold"
                                          >
                                            +
                                          </button>
                                        </div>
                                      </td>
                                    )}
                                    {pIdx === 0 && (
                                      <td
                                        rowSpan={tm.players.length}
                                        className="py-2.5 px-3 text-right align-middle whitespace-nowrap"
                                      >
                                        <div className="inline-flex items-center gap-1">
                                          <button
                                            onClick={() =>
                                              setEditingTeamDraft({
                                                id: tm.id,
                                                name: tm.name,
                                                players: tm.players.map((p) => ({
                                                  ...p,
                                                  aliases: [...(p.aliases || [])],
                                                })),
                                              })
                                            }
                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#FF5500]"
                                            title="Edit Team & TrackMan Handles"
                                          >
                                            <Edit3 className="w-3.5 h-3.5" />
                                          </button>
                                          <button
                                            onClick={() => handleRemoveTeam(tm.id, tm.name)}
                                            className="p-1.5 rounded-lg bg-slate-50 hover:bg-red-50 border border-slate-200 text-red-600"
                                            title="Remove Team"
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </div>
                                      </td>
                                    )}
                                  </tr>
                                );
                              });
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ADMIN SUB-TAB: SCHEDULE & COURSES EDITOR (SPREADSHEET VIEW) */}
                {adminSubTab === 'schedule' && (() => {
                  const updateWeekField = (weekNumber, field, val) => {
                    const next = schedule.map((s) =>
                      s.weekNumber === weekNumber ? { ...s, [field]: val } : s
                    );
                    setSchedule(next);
                  };
                  const updateHoleField = (weekNumber, holeIdx, field, val) => {
                    const next = schedule.map((s) => {
                      if (s.weekNumber !== weekNumber) return s;
                      const nextHoles = s.holes.map((h, idx) =>
                        idx === holeIdx ? { ...h, [field]: Number(val) || 0 } : h
                      );
                      return { ...s, holes: nextHoles };
                    });
                    setSchedule(next);
                  };
                  const toggle18Holes = (weekNumber) => {
                    const next = schedule.map((s) => {
                      if (s.weekNumber !== weekNumber) return s;
                      if (s.holes.length >= 18) {
                        return { ...s, holes: s.holes.slice(0, 9) };
                      }
                      const extra = Array.from({ length: 9 }, (_, i) => ({
                        number: s.holes.length + i + 1,
                        par: 4,
                        strokeIndex: (i * 2 + 2) % 18 || 18,
                        yards: 400,
                      }));
                      return { ...s, holes: [...s.holes, ...extra] };
                    });
                    setSchedule(next);
                  };

                  const regularWeeks = schedule
                    .filter((s) => s.stage === 'REGULAR')
                    .sort((a, b) => a.weekNumber - b.weekNumber);
                  const playoffWeeks = schedule
                    .filter((s) => s.stage !== 'REGULAR')
                    .sort((a, b) => a.weekNumber - b.weekNumber);

                  const renderEditableTable = (sectionTitle, rows) => (
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                      <div className="px-4 py-2.5 bg-[#1C232B] text-white flex items-center justify-between">
                        <span className="text-xs sm:text-sm font-extrabold">{sectionTitle}</span>
                        <span className="text-[11px] font-mono text-slate-300">
                          Thursdays • 8:00–11:00 PM
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-[1100px] text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                              <th className="py-2 px-2.5">Week</th>
                              <th className="py-2 px-2">Date</th>
                              <th className="py-2 px-2 min-w-[190px]">Course</th>
                              <th className="py-2 px-2 text-center">Par 3 Challenge</th>
                              <th className="py-2 px-2 min-w-[115px]">Front/Back</th>
                              <th className="py-2 px-2 w-24">Tee</th>
                              <th className="py-2 px-2 w-24">Pin</th>
                              <th className="py-2 px-2 w-20">Wind</th>
                              <th className="py-2 px-2 w-20">Gimmie</th>
                              <th className="py-2 px-2 w-20">Fairway</th>
                              <th className="py-2 px-2 w-20">Green</th>
                              <th className="py-2 px-2 w-14 text-center">Stimp</th>
                              <th className="py-2 px-2 text-center">Holes</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {rows.map((wk) => {
                              const isExpanded =
                                showScheduleHolesEditor && editingScheduleWeek === wk.weekNumber;
                              const isPlayoff = wk.stage !== 'REGULAR';
                              return (
                                <React.Fragment key={wk.weekNumber}>
                                  <tr className="bg-white hover:bg-slate-50/70">
                                    <td className="py-2 px-2.5 font-mono font-extrabold text-[#1C232B] whitespace-nowrap">
                                      W{wk.weekNumber}
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.playDate || ''}
                                        placeholder="9/17/2026"
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'playDate', e.target.value)
                                        }
                                        className="w-24 bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 font-mono text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.courseName}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'courseName', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 font-semibold text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5 text-center">
                                      {isPlayoff ? (
                                        <span className="text-slate-300">—</span>
                                      ) : (
                                        <input
                                          type="number"
                                          min={1}
                                          max={18}
                                          value={wk.ctpHole || ''}
                                          onChange={(e) =>
                                            updateWeekField(
                                              wk.weekNumber,
                                              'ctpHole',
                                              e.target.value ? Number(e.target.value) : ''
                                            )
                                          }
                                          className="w-12 bg-[#F4F6F9] border border-slate-200 rounded px-1.5 py-1 font-mono text-center text-[11px]"
                                        />
                                      )}
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.nineLabel}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'nineLabel', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.teeName}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'teeName', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.pinLocation || 'Easy'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'pinLocation', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.wind || 'None'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'wind', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.gimmieDistance || '8 Feet'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'gimmieDistance', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 font-mono text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.fairwayFirmness || 'Hard'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'fairwayFirmness', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.greenFirmness || 'Medium'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'greenFirmness', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-2 py-1 text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-1.5">
                                      <input
                                        type="text"
                                        value={wk.greenStimp || '9'}
                                        onChange={(e) =>
                                          updateWeekField(wk.weekNumber, 'greenStimp', e.target.value)
                                        }
                                        className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-1.5 py-1 font-mono text-center text-[11px]"
                                      />
                                    </td>
                                    <td className="py-1.5 px-2 text-center whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (isExpanded) {
                                            setShowScheduleHolesEditor(false);
                                          } else {
                                            setEditingScheduleWeek(wk.weekNumber);
                                            setShowScheduleHolesEditor(true);
                                          }
                                        }}
                                        className={`px-2 py-1 rounded border text-[10px] font-bold transition ${
                                          isExpanded
                                            ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                            : wk.holesVerifiedFromUpload
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                                        }`}
                                        title={
                                          wk.holesVerifiedFromUpload
                                            ? 'Synced from uploaded scorecard (click to view/edit)'
                                            : 'Auto-fills on 1st upload (click to view/edit)'
                                        }
                                      >
                                        {wk.holes.length}H
                                      </button>
                                    </td>
                                  </tr>
                                  {isExpanded && (
                                    <tr className="bg-[#F4F6F9]">
                                      <td colSpan={13} className="p-3 border-t border-b border-slate-200">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                          <span className="text-xs font-bold text-[#1C232B]">
                                            Week {wk.weekNumber} • {wk.courseName} ({wk.holes.length} Holes)
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => toggle18Holes(wk.weekNumber)}
                                            className="px-2.5 py-1 rounded bg-white border border-slate-300 text-[11px] font-bold text-slate-700"
                                          >
                                            {wk.holes.length >= 18 ? 'Switch to 9 Holes' : 'Expand to 18 Holes'}
                                          </button>
                                        </div>
                                        <div className="grid grid-cols-3 sm:grid-cols-9 gap-1.5">
                                          {wk.holes.map((h, hIdx) => (
                                            <div
                                              key={hIdx}
                                              className="bg-white border border-slate-200 rounded-lg p-2 space-y-1 text-[10px]"
                                            >
                                              <div className="font-mono font-bold text-[#1C232B]">
                                                H{h.number}
                                              </div>
                                              <select
                                                value={h.par}
                                                onChange={(e) =>
                                                  updateHoleField(wk.weekNumber, hIdx, 'par', e.target.value)
                                                }
                                                className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-1 py-0.5 font-mono"
                                              >
                                                <option value={3}>P3</option>
                                                <option value={4}>P4</option>
                                                <option value={5}>P5</option>
                                              </select>
                                              <input
                                                type="number"
                                                min={1}
                                                max={18}
                                                value={h.strokeIndex}
                                                onChange={(e) =>
                                                  updateHoleField(
                                                    wk.weekNumber,
                                                    hIdx,
                                                    'strokeIndex',
                                                    e.target.value
                                                  )
                                                }
                                                title="Stroke Index"
                                                className="w-full bg-[#F4F6F9] border border-slate-200 rounded px-1 py-0.5 font-mono"
                                              />
                                            </div>
                                          ))}
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );

                  return (
                    <div className="space-y-4">
                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#1C232B]">
                            Schedule &amp; Courses ({viewingSeasonMeta?.name})
                          </h3>
                          <p className="text-xs text-slate-500">
                            Edit any cell and click Save Schedule.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSaveScheduleConfig(INITIAL_SCHEDULE)}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#1C232B]"
                          >
                            Load TrackMan Schedule
                          </button>
                          <button
                            onClick={() => handleSaveScheduleConfig(schedule)}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>Save Schedule</span>
                          </button>
                        </div>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-extrabold text-[#1C232B]">
                              1-Click Sync from TrackMan Round(s) Tab
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              1. Drag the dark button to your Chrome Bookmarks Bar (one time). 2. Open your TrackMan <strong>Round(s)</strong> tab and click it. 3. Paste below and click Import Schedule.
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={trackmanScheduleBookmarkletCode}
                              onClick={(e) => {
                                e.preventDefault();
                                copyCodeSnippet(trackmanScheduleBookmarkletCode, 'TrackMan Schedule Bookmarklet');
                              }}
                              draggable
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C232B] hover:bg-slate-800 text-white text-xs font-bold cursor-grab"
                              title="Drag this button straight to your Chrome Bookmarks Bar!"
                            >
                              <span>Drag to Bookmarks Bar: Sync Schedule</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => copyCodeSnippet(trackmanScheduleBookmarkletCode, 'TrackMan Schedule Bookmarklet')}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#1C232B]"
                            >
                              <Copy className="w-3.5 h-3.5 text-[#FF5500]" />
                              <span>Copy</span>
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                          <textarea
                            rows={2}
                            value={scheduleImportText}
                            onChange={(e) => setScheduleImportText(e.target.value)}
                            placeholder='Paste TrackMan Schedule JSON here ({"source":"trackman_schedule",...})'
                            className="flex-1 bg-[#F4F6F9] border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#FF5500]"
                          />
                          <button
                            type="button"
                            onClick={handleImportScheduleData}
                            disabled={!scheduleImportText.trim()}
                            className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold disabled:opacity-50 shrink-0"
                          >
                            Import Schedule
                          </button>
                        </div>
                      </div>

                      {regularWeeks.length > 0 &&
                        renderEditableTable('TNI League — Best Ball, Net (Weeks 1–7)', regularWeeks)}
                      {playoffWeeks.length > 0 &&
                        renderEditableTable('TNI Playoffs — Match Play, Net (Weeks 8–10)', playoffWeeks)}
                    </div>
                  );
                })()}

                {/* ADMIN SUB-TAB 2: SCORE, CTP & PLAYOFF OVERRIDES */}
                {adminSubTab === 'rounds' && (
                  <div className="space-y-5">
                    {/* Import Whole Week from TrackMan Portal */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#1C232B]">
                            Import Whole Week from TrackMan Portal
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            1. Drag the dark button to your Chrome Bookmarks Bar (one time). 2. Open your TrackMan leaderboard and click it. 3. Paste below and click Import Week (updates scores, dots &amp; CTP).
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={trackmanBookmarkletCode}
                            onClick={(e) => {
                              e.preventDefault();
                              copyCodeSnippet(trackmanBookmarkletCode, 'TrackMan Bookmarklet');
                            }}
                            draggable
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1C232B] hover:bg-slate-800 text-white text-xs font-bold cursor-grab"
                            title="Drag this button straight to your Chrome Bookmarks Bar!"
                          >
                            <span>Drag to Bookmarks Bar: Copy TrackMan</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => copyCodeSnippet(trackmanBookmarkletCode, 'TrackMan Bookmarklet')}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-[#1C232B]"
                          >
                            <Copy className="w-3.5 h-3.5 text-[#FF5500]" />
                            <span>Copy</span>
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <textarea
                          rows={2}
                          value={portalImportText}
                          onChange={(e) => setPortalImportText(e.target.value)}
                          placeholder='Paste TrackMan JSON here ({"source":"trackman_portal",...})'
                          className="flex-1 bg-[#F4F6F9] border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#FF5500]"
                        />
                        <button
                          type="button"
                          onClick={handleImportPortalData}
                          disabled={!portalImportText.trim()}
                          className="px-4 py-2 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-xs font-bold disabled:opacity-50 shrink-0"
                        >
                          Import Week
                        </button>
                      </div>
                    </div>

                    {/* Weekly Closest to the Pin ($60) Manager */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#1C232B]">
                            Weekly Closest to the Pin ($60) &amp; Score Overrides
                          </h3>
                          <p className="text-xs text-slate-500">
                            Pick a week to set/override CTP or click the pencil on any player row to edit hole scores, dots, or New Joiner Lock.
                          </p>
                        </div>
                        <select
                          value={selectedWeekView}
                          onChange={(e) => setSelectedWeekView(Number(e.target.value))}
                          className="bg-[#F4F6F9] border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold"
                        >
                          {schedule.map((s) => (
                            <option key={s.weekNumber} value={s.weekNumber}>
                              Week {s.weekNumber} — {s.courseName}
                            </option>
                          ))}
                        </select>
                      </div>

                      {currentWeekEval && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-[#F4F6F9] border border-slate-200">
                          <select
                            value={currentWeekEval.config.ctpPlayerId || ''}
                            onChange={(e) =>
                              handleUpdateWeekCtp(
                                currentWeekEval.config.weekNumber,
                                e.target.value,
                                currentWeekEval.config.ctpDistance || ''
                              )
                            }
                            className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold"
                          >
                            <option value="">Select Week {selectedWeekView} CTP Winner...</option>
                            {allLeaguePlayersFlat.map((pl) => (
                              <option key={pl.id} value={pl.id}>
                                {pl.name} ({pl.teamName})
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder={`Distance (e.g. 4' 2")`}
                            defaultValue={currentWeekEval.config.ctpDistance || ''}
                            onBlur={(e) =>
                              handleUpdateWeekCtp(
                                currentWeekEval.config.weekNumber,
                                currentWeekEval.config.ctpPlayerId || '',
                                e.target.value
                              )
                            }
                            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                          />
                        </div>
                      )}

                      {/* Stored Player Rounds Spreadsheet Table */}
                      <div className="overflow-x-auto pt-2">
                        <table className="w-full text-left border-collapse min-w-[780px] text-xs">
                          <thead>
                            <tr className="bg-slate-100 text-[10px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                              <th className="py-2 px-3">Player</th>
                              <th className="py-2 px-3">TrackMan Handle</th>
                              <th className="py-2 px-3 text-center">Round HCP</th>
                              <th className="py-2 px-3">Hole-by-Hole Gross</th>
                              <th className="py-2 px-3 text-center">Total Gross</th>
                              <th className="py-2 px-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200">
                            {playerRounds
                              .filter((r) => Number(r.weekNumber) === selectedWeekView)
                              .map((rd) => {
                                const totalG = (rd.grossScores || []).reduce(
                                  (a, b) => a + (Number(b) || 0),
                                  0
                                );
                                return (
                                  <tr key={rd.id} className="bg-white hover:bg-slate-50">
                                    <td className="py-2 px-3 font-bold text-[#1C232B]">
                                      <div className="flex items-center gap-1.5">
                                        <span>{rd.playerName}</span>
                                        {rd.overriddenHoles?.some(Boolean) && (
                                          <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-extrabold uppercase">
                                            Override
                                          </span>
                                        )}
                                      </div>
                                    </td>
                                    <td className="py-2 px-3 font-mono text-[11px] text-slate-500">
                                      {rd.screenName}
                                    </td>
                                    <td className="py-2 px-3 text-center font-mono text-[11px] text-slate-600">
                                      {rd.trackmanHcp || '—'}
                                    </td>
                                    <td className="py-2 px-3 font-mono text-[11px] text-slate-700">
                                      {(rd.grossScores || []).join(' - ')}
                                    </td>
                                    <td className="py-2 px-3 text-center font-mono font-bold text-[#1C232B]">
                                      {totalG}
                                    </td>
                                    <td className="py-2 px-3 text-right whitespace-nowrap">
                                      <div className="inline-flex items-center gap-1">
                                        <button
                                          onClick={() =>
                                            setEditingRoundModal({
                                              ...rd,
                                              grossScores: [...(rd.grossScores || [])],
                                              whiteDots: [...(rd.whiteDots || [])],
                                              redDots: [...(rd.redDots || [])],
                                              overriddenHoles: [...(rd.overriddenHoles || [])],
                                              originalGrossScores: [...(rd.grossScores || [])],
                                              originalWhiteDots: [...(rd.whiteDots || [])],
                                              originalRedDots: [...(rd.redDots || [])],
                                            })
                                          }
                                          className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[#FF5500] hover:bg-slate-100"
                                          title="Edit Round"
                                        >
                                          <Edit3 className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteStoredRound(rd.id)}
                                          className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-red-600 hover:bg-red-50"
                                          title="Delete Round"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Playoff Bracket Manual Advancement */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#1C232B]">
                          Playoff Bracket Overrides
                        </h3>
                        <p className="text-xs text-slate-500">
                          Click a team to manually advance them (for sudden-death tiebreakers or forfeits). Click again to clear.
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        {[
                          ...leagueState.playoffs.qfMatches,
                          ...leagueState.playoffs.sfMatches,
                          leagueState.playoffs.champMatch,
                          leagueState.playoffs.thirdPlaceMatch,
                        ].map((m) => (
                          <div
                            key={m.id}
                            className="p-3 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-1.5"
                          >
                            <div className="font-bold text-slate-600">{m.bay}</div>
                            {[m.teamA, m.teamB].map((tm, idx) => {
                              const won = tm && m.winner?.teamId === tm.teamId;
                              return (
                                <button
                                  key={idx}
                                  disabled={!tm}
                                  onClick={() =>
                                    tm && handlePlayoffAdvanceOverride(m.id, tm.teamId)
                                  }
                                  className={`w-full px-2.5 py-1.5 rounded-lg text-left font-bold flex items-center justify-between ${
                                    won
                                      ? 'bg-[#FF5500] text-white'
                                      : 'bg-white border border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <span className="truncate">{tm?.teamName || 'TBD'}</span>
                                  {won && <Check className="w-3.5 h-3.5 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Final Week Individuals ($20 Buy-In) Manager */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#1C232B]">
                            Final Week Individuals ($20 Buy-In • Venmo @John-Suckow)
                          </h3>
                          <div className="text-xs text-slate-500">
                            Toggle players who have paid their $20 buy-in. Standings appear on the Standings & Scores tab once players are marked in.
                          </div>
                        </div>
                        <div className="text-xs font-mono font-bold text-[#FF5500]">
                          Pot: ${finalIndividualsState.totalPot} ({finalIndividualsPaidIds.length} in) • 1st ${finalIndividualsState.payouts[0]} / 2nd ${finalIndividualsState.payouts[1]} / 3rd ${finalIndividualsState.payouts[2]}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {allLeaguePlayersFlat.map((pl) => {
                          const isIn = finalIndividualsPaidIds.includes(pl.id);
                          return (
                            <button
                              key={pl.id}
                              onClick={() => handleToggleFinalIndPaid(pl.id)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                                isIn
                                  ? 'bg-[#FF5500] text-white border-[#FF5500]'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {pl.name} {isIn ? '✓' : ''}
                            </button>
                          );
                        })}
                      </div>

                      {finalIndividualsState.entries.some(
                        (ent, idx) =>
                          idx < 4 &&
                          ent.evalRes &&
                          finalIndividualsState.entries.some(
                            (other, oIdx) =>
                              oIdx !== idx &&
                              other.evalRes &&
                              other.evalRes.netToPar === ent.evalRes.netToPar
                          )
                      ) && (
                        <div className="pt-2 border-t border-slate-200 space-y-2">
                          <div className="text-xs font-bold text-amber-800">
                            Sudden-Death Tiebreakers (Hole 10+)
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {finalIndividualsState.entries
                              .filter(
                                (ent, idx) =>
                                  idx < 4 &&
                                  ent.evalRes &&
                                  finalIndividualsState.entries.some(
                                    (other, oIdx) =>
                                      oIdx !== idx &&
                                      other.evalRes &&
                                      other.evalRes.netToPar === ent.evalRes.netToPar
                                  )
                              )
                              .map((ent) => (
                                <div
                                  key={ent.id}
                                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs"
                                >
                                  <span className="font-bold text-[#1C232B]">
                                    {ent.name} ({formatToPar(ent.evalRes.netToPar, scoreNotation)})
                                  </span>
                                  <select
                                    value={finalIndTieOrders[ent.id] || ''}
                                    onChange={(e) => handleSetFinalIndTieOrder(ent.id, e.target.value)}
                                    className="px-2 py-1 rounded bg-white border border-amber-300 text-[11px] font-bold text-amber-900"
                                  >
                                    <option value="">Tied (Needs H10+)</option>
                                    <option value="1">Playoff #1</option>
                                    <option value="2">Playoff #2</option>
                                    <option value="3">Playoff #3</option>
                                  </select>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ADMIN SUB-TAB 3: HOW THE SAUSAGE IS MADE (RULES ENGINE, PASSWORD & VERCEL CODE) */}
                {adminSubTab === 'engine' && (
                  <div className="space-y-5">
                    {/* Commissioner Rules & Password Settings */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                        <h3 className="text-sm font-extrabold text-[#1C232B]">
                          How the Scoring Engine Works
                        </h3>
                        <ul className="space-y-2 text-xs text-slate-600">
                          <li>
                            <strong className="text-[#1C232B]">1. Scorecard Scanning:</strong>{' '}
                            Uploaded TrackMan photos are compressed client-side, parsed via{' '}
                            <code className="font-mono text-[11px]">/api/parse-scorecard</code>, and matched to your roster &amp; course schedule automatically.
                          </li>
                          <li>
                            <strong className="text-[#1C232B]">2. Custom Dot Rules:</strong> Par 3s receive 0 strokes; Par 4s cap at 1 stroke; Par 5s cap at 2 strokes; plus-handicap red (+1) dots are ignored.
                          </li>
                          <li>
                            <strong className="text-[#1C232B]">3. Prior-Season Winner Penalty:</strong>{' '}
                            Defending champions lose 1 valid stroke per week on their easiest stroked hole (highest Stroke Index), never going into plus territory.
                          </li>
                          <li>
                            <strong className="text-[#1C232B]">4. Tiebreakers &amp; Best Ball:</strong>{' '}
                            Weekly and Week 7 playoff seeding ties break by best net team score on the #1 Stroke Index hole, then #2, etc.
                          </li>
                        </ul>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
                        <h3 className="text-sm font-extrabold text-[#1C232B]">
                          Change Commissioner Password
                        </h3>
                        <p className="text-xs text-slate-500">
                          Update the password used to unlock Commissioner tools.
                        </p>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newPinInput}
                            onChange={(e) => setNewPinInput(e.target.value)}
                            placeholder="New password (min 4 chars)"
                            className="flex-1 bg-[#F4F6F9] border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-mono font-bold"
                          />
                          <button
                            onClick={handleSaveNewPin}
                            className="px-4 py-2 rounded-xl bg-[#1C232B] text-white text-xs font-bold"
                          >
                            Update
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <footer className="mt-10 pt-6 pb-4 border-t border-slate-200/80 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
          <div className="bg-white border border-slate-200 rounded-2xl px-6 py-4 shadow-xs flex justify-center">
            <img
              src={LEAGUE_LOGO_SRC}
              alt="Thursday Night Invitational — Sponsored by Sip of Sunshine"
              className="max-h-28 w-auto object-contain"
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <SipOfSunshineSun className="w-5 h-5" />
            <span className="font-semibold text-[#1A3C26]">
              Thursday Night Invitational • Sponsored by Sip of Sunshine
            </span>
            <CrossedClubsIcon className="w-4 h-4 text-[#6E7843]" />
          </div>
        </footer>
      </main>

      {/* ====================================================================
          MODAL 1: ADD NEW TEAM MODAL
         ==================================================================== */}
      {newTeamModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddTeam}
            className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl text-xs"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-[#1C232B]">Add League Team</h3>
              <button
                type="button"
                onClick={() => setNewTeamModalOpen(false)}
                className="p-1 rounded-lg bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Team Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Fairway Bandits"
                value={newTeamDraft.name}
                onChange={(e) => setNewTeamDraft({ ...newTeamDraft, name: e.target.value })}
                className="w-full bg-[#F4F6F9] border border-slate-300 rounded-lg px-3 py-2 font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-2">
                <div className="font-bold text-[#FF5500]">Player 1</div>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newTeamDraft.p1Name}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p1Name: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
                />
                <input
                  type="text"
                  placeholder="HCP (e.g. 11.4)"
                  value={newTeamDraft.p1Hcp}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p1Hcp: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
                <input
                  type="text"
                  placeholder="TrackMan Handles (comma-sep)"
                  value={newTeamDraft.p1Aliases}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p1Aliases: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-[#F4F6F9] border border-slate-200 space-y-2">
                <div className="font-bold text-[#FF5500]">Player 2</div>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={newTeamDraft.p2Name}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p2Name: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
                />
                <input
                  type="text"
                  placeholder="HCP (e.g. 14.2)"
                  value={newTeamDraft.p2Hcp}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p2Hcp: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono"
                />
                <input
                  type="text"
                  placeholder="TrackMan Handles (comma-sep)"
                  value={newTeamDraft.p2Aliases}
                  onChange={(e) => setNewTeamDraft({ ...newTeamDraft, p2Aliases: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewTeamModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FF5500] text-white font-bold"
              >
                Create Team
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          MODAL 1A: START NEW SEASON
         ==================================================================== */}
      {newSeasonModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateNewSeason}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-[#1C232B]">Start New Season</h3>
              <button
                type="button"
                onClick={() => setNewSeasonModalOpen(false)}
                className="p-1 rounded-lg bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              This will archive <strong>{viewingSeasonMeta?.name}</strong> as read-only (keeping all standings, stats, and payouts) and launch a fresh active season.
            </p>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                New Season Name
              </label>
              <input
                type="text"
                required
                value={newSeasonDraft.name}
                onChange={(e) => setNewSeasonDraft({ ...newSeasonDraft, name: e.target.value })}
                placeholder="e.g. 2027 Season"
                className="w-full bg-[#F4F6F9] border border-slate-300 rounded-xl px-3.5 py-2 text-sm font-bold text-[#1C232B]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={newSeasonDraft.carryOverTeams}
                onChange={(e) =>
                  setNewSeasonDraft({ ...newSeasonDraft, carryOverTeams: e.target.checked })
                }
                className="rounded border-slate-300 text-[#FF5500]"
              />
              <span>Carry over teams, players &amp; TrackMan aliases</span>
            </label>

            {newSeasonDraft.carryOverTeams && (
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pl-5">
                <input
                  type="checkbox"
                  checked={newSeasonDraft.applyWinnerPenalty}
                  onChange={(e) =>
                    setNewSeasonDraft({ ...newSeasonDraft, applyWinnerPenalty: e.target.checked })
                  }
                  className="rounded border-slate-300 text-[#FF5500]"
                />
                <span>Apply -1 stroke penalty to defending champion</span>
              </label>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewSeasonModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold hover:bg-[#E04B00]"
              >
                Archive &amp; Start Season
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ====================================================================
          MODAL 1C: FULL-SCREEN UPLOAD SUCCESS / FAILURE INTERSTITIAL
         ==================================================================== */}
      {uploadResultModal && (
        <div className="fixed inset-0 z-50 bg-[#1C232B]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-7 sm:p-8 text-center space-y-5 shadow-2xl">
            <div
              className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                uploadResultModal.status === 'success'
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-red-100 text-red-600'
              }`}
            >
              {uploadResultModal.status === 'success' ? (
                <CheckCircle2 className="w-9 h-9" />
              ) : (
                <AlertCircle className="w-9 h-9" />
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-extrabold text-[#1C232B]">
                {uploadResultModal.title}
              </h3>
              {uploadResultModal.status === 'success' ? (
                <>
                  <div className="text-sm font-bold text-[#FF5500]">
                    Week {uploadResultModal.weekNumber} • {uploadResultModal.courseName}
                  </div>
                  {uploadResultModal.players?.length > 0 && (
                    <div className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-3 text-xs text-slate-700 space-y-1 text-left">
                      {uploadResultModal.players.map((p, idx) => (
                        <div key={idx} className="font-semibold flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{p}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3.5 font-medium break-words">
                  {uploadResultModal.message}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {uploadResultModal.status === 'success' && (
                <button
                  onClick={() => {
                    const wk = uploadResultModal.weekNumber;
                    setUploadResultModal(null);
                    setSelectedWeekView(wk);
                    setActiveTab('standings');
                  }}
                  className="flex-1 py-3 px-4 rounded-xl bg-[#FF5500] hover:bg-[#E04B00] text-white text-sm font-extrabold"
                >
                  View Standings
                </button>
              )}
              <button
                onClick={() => setUploadResultModal(null)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold ${
                  uploadResultModal.status === 'success'
                    ? 'bg-slate-100 hover:bg-slate-200 text-[#1C232B]'
                    : 'bg-[#1C232B] hover:bg-slate-800 text-white'
                }`}
              >
                {uploadResultModal.status === 'success' ? 'Done' : 'Close & Try Again'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 1B: DUPLICATE SCORECARD OVERRIDE CONFIRMATION
         ==================================================================== */}
      {pendingDuplicateUpload && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1C232B]">
                  Scorecard Already Uploaded
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  A round for <strong>Week {pendingDuplicateUpload.weekNumber}</strong> ({pendingDuplicateUpload.courseName}) already exists for:
                </p>
              </div>
            </div>

            <div className="space-y-2 bg-[#F4F6F9] border border-slate-200 rounded-xl p-3 text-xs max-h-80 overflow-y-auto">
              {(pendingDuplicateUpload.reviewRows || []).map((row) => (
                <div
                  key={row.docId}
                  className={`rounded-lg border transition overflow-hidden ${
                    row.selected
                      ? 'bg-white border-[#FF5500]/50 shadow-2xs'
                      : 'bg-slate-100/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 p-2">
                    <label className="flex items-center gap-2 min-w-0 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={Boolean(row.selected)}
                        onChange={() =>
                          setPendingDuplicateUpload((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  reviewRows: prev.reviewRows.map((r) =>
                                    r.docId === row.docId ? { ...r, selected: !r.selected } : r
                                  ),
                                }
                              : null
                          )
                        }
                        className="rounded border-slate-300 text-[#FF5500] focus:ring-[#FF5500]"
                      />
                      <span className="font-bold text-[#1C232B] truncate">{row.playerName}</span>
                      {!row.isExisting && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          New
                        </span>
                      )}
                      {row.isExisting && row.diffCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                          {row.diffCount} hole diff{row.diffCount > 1 ? 's' : ''}
                        </span>
                      )}
                      {row.isExisting && row.diffCount === 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          Exact Match
                        </span>
                      )}
                    </label>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[11px] text-slate-600">
                        {row.isExisting ? (
                          <>
                            {row.existingGross} →{' '}
                            <strong className="text-[#FF5500]">{row.newGross}</strong>
                          </>
                        ) : (
                          <>
                            Gross: <strong className="text-[#1C232B]">{row.newGross}</strong>
                          </>
                        )}
                      </span>
                      {row.holeDiffs?.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDuplicateUpload((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    reviewRows: prev.reviewRows.map((r) =>
                                      r.docId === row.docId ? { ...r, expanded: !r.expanded } : r
                                    ),
                                  }
                                : null
                            )
                          }
                          className="px-2 py-0.5 rounded bg-white border border-slate-300 hover:border-[#FF5500] text-[10px] font-bold text-[#1C232B]"
                        >
                          {row.expanded ? 'Hide ▲' : row.isExisting ? 'Compare ▾' : 'Scores ▾'}
                        </button>
                      )}
                    </div>
                  </div>
                  {row.expanded && row.holeDiffs?.length > 0 && (
                    <div className="border-t border-slate-200 bg-white p-2 overflow-x-auto">
                      <table className="w-full text-center border-collapse font-mono text-[10px]">
                        <thead>
                          <tr className="text-slate-400 border-b border-slate-100">
                            <th className="py-1 px-1.5 text-left font-sans">Hole</th>
                            {row.holeDiffs.map((hd) => (
                              <th
                                key={hd.holeNumber}
                                className={`py-1 px-1 ${hd.changed ? 'text-[#FF5500] font-extrabold' : ''}`}
                              >
                                H{hd.holeNumber}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {row.isExisting && (
                            <tr className="border-b border-slate-100 text-slate-600">
                              <td className="py-1 px-1.5 text-left font-sans font-semibold">Existing</td>
                              {row.holeDiffs.map((hd) => (
                                <td
                                  key={hd.holeNumber}
                                  className={`py-1 px-1 ${hd.changed ? 'bg-amber-50 font-bold text-[#1C232B]' : ''}`}
                                >
                                  {hd.exGross}
                                </td>
                              ))}
                            </tr>
                          )}
                          <tr className="text-[#1C232B]">
                            <td className="py-1 px-1.5 text-left font-sans font-semibold">New</td>
                            {row.holeDiffs.map((hd) => (
                              <td
                                key={hd.holeNumber}
                                className={`py-1 px-1 ${
                                  hd.changed ? 'bg-orange-100 font-extrabold text-[#FF5500]' : ''
                                }`}
                              >
                                {hd.nwGross}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-500">
              Select which players to upload. Unchecked existing players will keep their current scores.
            </p>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setPendingDuplicateUpload(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                Cancel
              </button>
              {(() => {
                const selectedIds = new Set(
                  (pendingDuplicateUpload.reviewRows || [])
                    .filter((r) => r.selected)
                    .map((r) => r.docId)
                );
                return (
                  <button
                    disabled={selectedIds.size === 0}
                    onClick={async () => {
                      const payload = pendingDuplicateUpload;
                      const chosenDocs = payload.roundDocs.filter((rd) => selectedIds.has(rd.id));
                      const chosenNames = (payload.reviewRows || [])
                        .filter((r) => selectedIds.has(r.docId))
                        .map((r) => (r.teamName ? `${r.playerName} (${r.teamName})` : r.playerName));
                      setPendingDuplicateUpload(null);
                      if (chosenDocs.length > 0) {
                        await commitParsedRounds(chosenDocs, {
                          ...payload.summary,
                          players: chosenNames,
                        });
                      }
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold hover:bg-[#E04B00] disabled:opacity-50"
                  >
                    Upload Selected ({selectedIds.size})
                  </button>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: COMMISSIONER ROUND OVERRIDE EDITOR
         ==================================================================== */}
      {editingRoundModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-[#1C232B]">
                Edit Round • {editingRoundModal.playerName} (Week {editingRoundModal.weekNumber})
              </h3>
              <button
                onClick={() => setEditingRoundModal(null)}
                className="p-1 rounded-lg bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-9 gap-2">
              {(editingRoundModal.holes || EAGLE_CREST_HOLES).map((h, idx) => {
                const gross = editingRoundModal.grossScores[idx] ?? h.par;
                const wDots = editingRoundModal.whiteDots[idx] ?? 0;
                const rDot = Boolean(editingRoundModal.redDots[idx]);

                const cycleDot = () => {
                  const nextW = [...editingRoundModal.whiteDots];
                  const nextR = [...editingRoundModal.redDots];
                  if (!rDot && wDots === 0) {
                    nextW[idx] = 1;
                  } else if (!rDot && wDots === 1) {
                    nextW[idx] = 2;
                  } else if (!rDot && wDots >= 2) {
                    nextW[idx] = 0;
                    nextR[idx] = true;
                  } else {
                    nextW[idx] = 0;
                    nextR[idx] = false;
                  }
                  setEditingRoundModal({
                    ...editingRoundModal,
                    whiteDots: nextW,
                    redDots: nextR,
                  });
                };

                const isHoleOverridden = Boolean(
                  editingRoundModal.overriddenHoles?.[idx] ||
                    (editingRoundModal.originalGrossScores &&
                      gross !== editingRoundModal.originalGrossScores[idx]) ||
                    (editingRoundModal.originalWhiteDots &&
                      wDots !== (editingRoundModal.originalWhiteDots[idx] || 0)) ||
                    (editingRoundModal.originalRedDots &&
                      rDot !== Boolean(editingRoundModal.originalRedDots[idx]))
                );
                return (
                  <div
                    key={idx}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 ${
                      isHoleOverridden
                        ? 'bg-red-50 border-red-300'
                        : 'bg-[#F4F6F9] border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
                      <span>H{h.number} (P{h.par})</span>
                      {editingRoundModal.overriddenHoles?.[idx] && (
                        <button
                          type="button"
                          title="Clear override lock on this hole"
                          onClick={() => {
                            const nextOvr = [...(editingRoundModal.overriddenHoles || [])];
                            nextOvr[idx] = false;
                            setEditingRoundModal({ ...editingRoundModal, overriddenHoles: nextOvr });
                          }}
                          className="px-1 rounded bg-red-100 text-red-700 font-bold hover:bg-red-200"
                        >
                          OVR ×
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          const arr = [...editingRoundModal.grossScores];
                          arr[idx] = Math.max(1, gross - 1);
                          setEditingRoundModal({ ...editingRoundModal, grossScores: arr });
                        }}
                        className="w-5 h-5 rounded bg-white border border-slate-300 flex items-center justify-center text-xs font-bold"
                      >
                        -
                      </button>
                      <span className="font-mono font-bold text-sm text-[#1C232B] w-5 text-center">
                        {gross}
                      </span>
                      <button
                        onClick={() => {
                          const arr = [...editingRoundModal.grossScores];
                          arr[idx] = Math.min(15, gross + 1);
                          setEditingRoundModal({ ...editingRoundModal, grossScores: arr });
                        }}
                        className="w-5 h-5 rounded bg-white border border-slate-300 flex items-center justify-center text-xs font-bold"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={cycleDot}
                      className={`w-full py-1 rounded text-[10px] font-mono font-bold ${
                        rDot
                          ? 'bg-red-100 text-red-700 border border-red-300'
                          : wDots > 0
                          ? 'bg-orange-100 text-[#FF5500] border border-orange-300'
                          : 'bg-white text-slate-500 border border-slate-200'
                      }`}
                    >
                      {rDot ? 'Red +1' : wDots > 0 ? `${wDots} Dot` : '0 Dots'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setEditingRoundModal({
                      ...editingRoundModal,
                      isNewJoinerLocked: !editingRoundModal.isNewJoinerLocked,
                    })
                  }
                  className={`ml-2 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition ${
                    editingRoundModal.isNewJoinerLocked
                      ? 'bg-amber-100 border-amber-300 text-amber-800'
                      : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                >
                  HCP Lock: {editingRoundModal.isNewJoinerLocked ? 'Locked (0)' : 'Active'}
                </button>
              </div>

              <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingRoundModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAdminRoundOverride}
                className="px-4 py-2 rounded-xl bg-[#FF5500] text-white text-xs font-bold"
              >
                Save Changes
              </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: RESET SEASON CONFIRMATION
         ==================================================================== */}
      {confirmResetModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-extrabold text-[#1C232B]">Reset Season Data?</h3>
            <p className="text-xs text-slate-500">
              Restores default teams, schedule, and sample scores.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmResetModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setConfirmResetModal(false);
                  setLastUploadSummary(null);
                  await seedDatabaseToDefaults();
                  triggerToast('Season data reset.');
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}