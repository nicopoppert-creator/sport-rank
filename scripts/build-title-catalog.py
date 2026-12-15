#!/usr/bin/env python3
"""Build curated major-title catalog to supplement incomplete Wikidata awards."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def years(title: str, ys: list[int], source: str, weight: int) -> list[dict]:
    return [
        {"title": title, "year": y, "source": source, "weight": weight} for y in ys
    ]


def counted(title: str, count: int, source: str, weight: int) -> list[dict]:
    return [
        {
            "title": title,
            "year": None,
            "count": count,
            "source": source,
            "weight": weight,
        }
    ]


athletes: dict[str, list[dict]] = {}


def add(athlete_id: str, items: list[dict]) -> None:
    athletes[athlete_id] = items


# Football
add(
    "messi",
    years("FIFA World Cup", [2022], "FIFA", 10)
    + years("Copa América", [2021, 2024], "CONMEBOL", 7)
    + years("Finalissima", [2022], "UEFA/CONMEBOL", 5)
    + years("UEFA Champions League", [2006, 2009, 2011, 2015], "UEFA", 8)
    + years(
        "Ballon d'Or",
        [2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023],
        "France Football",
        7,
    )
    + years(
        "FIFA World Player / The Best",
        [2009, 2010, 2011, 2012, 2015, 2019, 2022],
        "FIFA",
        6,
    )
    + years(
        "La Liga",
        [2005, 2006, 2009, 2010, 2011, 2013, 2015, 2016, 2018, 2019],
        "Laliga",
        2,
    )
    + years("Olympic gold", [2008], "IOC", 6),
)
add(
    "ronaldo",
    years("UEFA Champions League", [2008, 2014, 2016, 2017, 2018], "UEFA", 8)
    + years("UEFA European Championship", [2016], "UEFA", 8)
    + years("UEFA Nations League", [2019], "UEFA", 5)
    + years("Ballon d'Or", [2008, 2013, 2014, 2016, 2017], "France Football", 7)
    + years("FIFA Club World Cup", [2008, 2014, 2016, 2017], "FIFA", 5)
    + years("Premier League", [2007, 2008, 2009], "Premier League", 2)
    + years("La Liga", [2012, 2017], "Laliga", 2)
    + years("Serie A", [2019, 2020], "Lega Serie A", 2),
)
add(
    "mbappe",
    years("FIFA World Cup", [2018], "FIFA", 10)
    + years("UEFA Nations League", [2021], "UEFA", 5)
    + years("FIFA World Cup Golden Boot", [2022], "FIFA", 6)
    + years("FIFA World Cup Silver Ball", [2022], "FIFA", 5)
    + years(
        "Ligue 1",
        [2017, 2018, 2019, 2020, 2022, 2023, 2024],
        "Ligue 1",
        2,
    )
    + years("Coupe de France", [2017, 2018, 2020, 2021, 2024], "FFF", 2)
    + years("Kopa Trophy", [2018], "France Football", 3)
    + years("Golden Boy", [2017], "Tuttosport", 3),
)
add(
    "haaland",
    years("UEFA Champions League", [2023], "UEFA", 8)
    + years("Premier League", [2023, 2024], "Premier League", 2)
    + years("FIFA Club World Cup", [2023], "FIFA", 5)
    + years("Bundesliga", [2020, 2021, 2022], "DFL", 2)
    + years("European Golden Shoe", [2023], "European Sports Media", 4),
)
add(
    "neymar",
    years("Olympic gold", [2016], "IOC", 6)
    + years("Copa América", [2019], "CONMEBOL", 7)
    + years("Copa Libertadores", [2011], "CONMEBOL", 7)
    + years("Ligue 1", [2018, 2019, 2020, 2022, 2023], "Ligue 1", 2)
    + years("FIFA Confederations Cup", [2013], "FIFA", 5),
)
add(
    "modric",
    years(
        "UEFA Champions League",
        [2014, 2016, 2017, 2018, 2022, 2024],
        "UEFA",
        8,
    )
    + years("Ballon d'Or", [2018], "France Football", 7)
    + years("FIFA World Cup runner-up", [2018], "FIFA", 4)
    + years("La Liga", [2017, 2020, 2022, 2024], "Laliga", 2),
)
add(
    "benzema",
    years("UEFA Champions League", [2014, 2016, 2017, 2018, 2022], "UEFA", 8)
    + years("Ballon d'Or", [2022], "France Football", 7)
    + years("La Liga", [2012, 2017, 2020, 2022], "Laliga", 2),
)
add(
    "salah",
    years("UEFA Champions League", [2019], "UEFA", 8)
    + years("Premier League", [2020], "Premier League", 2)
    + years("FIFA Club World Cup", [2019], "FIFA", 5)
    + years("UEFA Super Cup", [2019], "UEFA", 3)
    + years("FA Cup", [2022], "The FA", 2)
    + years("EFL Cup", [2022, 2024], "EFL", 2)
    + years("African Footballer of the Year", [2017, 2018], "CAF", 4),
)
add(
    "kane",
    years("World Cup Golden Boot", [2018], "FIFA", 6)
    + years("European Championship runner-up", [2021, 2024], "UEFA", 3)
    + years("Premier League Golden Boot", [2016, 2017, 2021], "Premier League", 3),
)
add(
    "lewandowski",
    years(
        "Bundesliga",
        [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021],
        "DFL",
        2,
    )
    + years("UEFA Champions League", [2013], "UEFA", 8)
    + years("The Best FIFA Men's Player", [2020, 2021], "FIFA", 6)
    + years("European Golden Shoe", [2021, 2022], "ESM", 4)
    + years("La Liga", [2023], "Laliga", 2),
)
add(
    "debruyne",
    years("Premier League", [2018, 2019, 2021, 2022, 2023, 2024], "Premier League", 2)
    + years("UEFA Champions League", [2023], "UEFA", 8)
    + years("FIFA Club World Cup", [2023], "FIFA", 5),
)
add(
    "vinicius",
    years("UEFA Champions League", [2022, 2024], "UEFA", 8)
    + years("La Liga", [2022, 2024], "Laliga", 2)
    + years("The Best FIFA Men's Player", [2024], "FIFA", 6),
)
add(
    "bellingham",
    years("UEFA Champions League", [2024], "UEFA", 8)
    + years("La Liga", [2024], "Laliga", 2)
    + years("UEFA Nations League", [2023], "UEFA", 5)
    + years("Kopa Trophy", [2023], "France Football", 3),
)
add(
    "yamal",
    years("UEFA European Championship", [2024], "UEFA", 8)
    + years("Golden Boy", [2024], "Tuttosport", 3)
    + years("Kopa Trophy", [2024], "France Football", 3)
    + years("La Liga", [2023], "Laliga", 2),
)
add(
    "rodri",
    years("UEFA Champions League", [2023], "UEFA", 8)
    + years("Ballon d'Or", [2024], "France Football", 7)
    + years("Premier League", [2021, 2022, 2023, 2024], "Premier League", 2)
    + years("UEFA European Championship", [2024], "UEFA", 8)
    + years("FIFA Club World Cup", [2023], "FIFA", 5),
)
add(
    "putellas",
    years("Ballon d'Or Féminin", [2021, 2022], "France Football", 7)
    + years(
        "UEFA Women's Champions League",
        [2019, 2020, 2021, 2022, 2023],
        "UEFA",
        8,
    )
    + years("FIFA Women's World Cup", [2023], "FIFA", 10)
    + years("UEFA Women's Euro", [2022], "UEFA", 8),
)
add(
    "bonmati",
    years("Ballon d'Or Féminin", [2023, 2024], "France Football", 7)
    + years("FIFA Women's World Cup", [2023], "FIFA", 10)
    + years(
        "UEFA Women's Champions League",
        [2021, 2022, 2023, 2024],
        "UEFA",
        8,
    )
    + years("UEFA Women's Euro", [2022], "UEFA", 8),
)
add(
    "dembele",
    years("La Liga", [2018, 2019], "Laliga", 2)
    + years("Copa del Rey", [2018, 2021], "RFEF", 2)
    + years("Ligue 1", [2023, 2024], "Ligue 1", 2),
)
add(
    "wirtz",
    years("DFB-Pokal", [2024], "DFB", 2)
    + years("UEFA Euro runner-up", [2024], "UEFA", 3),
)
add(
    "musiala",
    years("Bundesliga", [2021, 2022, 2023], "DFL", 2)
    + years("DFB-Pokal", [2020], "DFB", 2),
)
add(
    "foden",
    years("Premier League", [2021, 2022, 2023, 2024], "Premier League", 2)
    + years("UEFA Champions League", [2023], "UEFA", 8)
    + years("FIFA Club World Cup", [2023], "FIFA", 5),
)
add(
    "pedri",
    years("UEFA European Championship", [2024], "UEFA", 8)
    + years("UEFA Nations League", [2023], "UEFA", 5)
    + years("La Liga", [2023], "Laliga", 2),
)
add(
    "saka",
    years("FA Community Shield", [2023], "The FA", 1)
    + years("UEFA Euro runner-up", [2021, 2024], "UEFA", 3),
)
add(
    "marta",
    years("Olympic silver", [2004, 2008], "IOC", 4)
    + years("Copa América Femenina", [2018], "CONMEBOL", 6)
    + years(
        "FIFA World Player",
        [2006, 2007, 2008, 2009, 2010, 2018],
        "FIFA",
        6,
    ),
)
add(
    "hamm",
    years("FIFA Women's World Cup", [1991, 1999], "FIFA", 10)
    + years("Olympic gold", [1996, 2004], "IOC", 6),
)
add(
    "rapinoe",
    years("FIFA Women's World Cup", [2015, 2019], "FIFA", 10)
    + years("Ballon d'Or Féminin", [2019], "France Football", 7)
    + years("Olympic gold", [2012], "IOC", 6),
)
add(
    "pele",
    years("FIFA World Cup", [1958, 1962, 1970], "FIFA", 10)
    + counted("Copa Libertadores", 2, "CONMEBOL", 7),
)
add(
    "maradona",
    years("FIFA World Cup", [1986], "FIFA", 10)
    + years("UEFA Cup", [1989], "UEFA", 6),
)
add(
    "zidane",
    years("FIFA World Cup", [1998], "FIFA", 10)
    + years("UEFA European Championship", [2000], "UEFA", 8)
    + years("UEFA Champions League", [2002], "UEFA", 8)
    + years("Ballon d'Or", [1998], "France Football", 7),
)
add(
    "r9",
    years("FIFA World Cup", [1994, 2002], "FIFA", 10)
    + years("Ballon d'Or", [1997, 2002], "France Football", 7),
)
add(
    "ronaldinho",
    years("FIFA World Cup", [2002], "FIFA", 10)
    + years("Ballon d'Or", [2005], "France Football", 7)
    + years("UEFA Champions League", [2006], "UEFA", 8),
)
add(
    "iniesta",
    years("FIFA World Cup", [2010], "FIFA", 10)
    + years("UEFA European Championship", [2008, 2012], "UEFA", 8)
    + years("UEFA Champions League", [2006, 2009, 2011, 2015], "UEFA", 8),
)
add(
    "xavi",
    years("FIFA World Cup", [2010], "FIFA", 10)
    + years("UEFA European Championship", [2008, 2012], "UEFA", 8)
    + years("UEFA Champions League", [2006, 2009, 2011], "UEFA", 8),
)

# Elite footballers whose Wikidata P166 majors are thin / missing — curated CV fill.
add(
    "van-dijk",
    years("UEFA Champions League", [2019], "UEFA", 8)
    + years("Premier League", [2020, 2025], "Premier League", 2)
    + years("FIFA Club World Cup", [2019], "FIFA", 5)
    + years("UEFA Super Cup", [2019], "UEFA", 3)
    + years("FA Cup", [2022], "The FA", 2)
    + years("EFL Cup", [2022, 2024], "EFL", 2)
    + years("UEFA Men's Player of the Year", [2019], "UEFA", 6)
    + years("PFA Players' Player of the Year", [2019], "PFA", 4)
    + years("Premier League Player of the Season", [2019], "Premier League", 3),
)
add(
    "alisson-becker",
    years("UEFA Champions League", [2019], "UEFA", 8)
    + years("Premier League", [2020, 2025], "Premier League", 2)
    + years("FIFA Club World Cup", [2019], "FIFA", 5)
    + years("UEFA Super Cup", [2019], "UEFA", 3)
    + years("FA Cup", [2022], "The FA", 2)
    + years("EFL Cup", [2022, 2024], "EFL", 2)
    + years("Premier League Golden Glove", [2019, 2020, 2022], "Premier League", 2),
)
add(
    "trent-alexander-arnold",
    years("UEFA Champions League", [2019], "UEFA", 8)
    + years("Premier League", [2020, 2025], "Premier League", 2)
    + years("FIFA Club World Cup", [2019], "FIFA", 5)
    + years("UEFA Super Cup", [2019], "UEFA", 3)
    + years("FA Cup", [2022], "The FA", 2)
    + years("EFL Cup", [2022, 2024], "EFL", 2),
)
add(
    "andy-robertson",
    years("UEFA Champions League", [2019], "UEFA", 8)
    + years("Premier League", [2020, 2025], "Premier League", 2)
    + years("FIFA Club World Cup", [2019], "FIFA", 5)
    + years("UEFA Super Cup", [2019], "UEFA", 3)
    + years("FA Cup", [2022], "The FA", 2)
    + years("EFL Cup", [2022, 2024], "EFL", 2),
)
add(
    "neuer",
    years("FIFA World Cup", [2014], "FIFA", 10)
    + years("UEFA Champions League", [2013, 2020], "UEFA", 8)
    + years(
        "Bundesliga",
        [2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2025],
        "DFL",
        2,
    )
    + years("FIFA Club World Cup", [2013, 2020], "FIFA", 5)
    + years("UEFA Super Cup", [2013, 2020], "UEFA", 3),
)
add(
    "toni-kroos",
    years("FIFA World Cup", [2014], "FIFA", 10)
    + years("UEFA Champions League", [2013, 2016, 2017, 2018, 2022, 2024], "UEFA", 8)
    + years("Bundesliga", [2013, 2014], "DFL", 2)
    + years("La Liga", [2017, 2020, 2022, 2024], "Laliga", 2)
    + years("FIFA Club World Cup", [2014, 2016, 2017, 2018, 2022], "FIFA", 5),
)
add(
    "kimmich",
    years("UEFA Champions League", [2020], "UEFA", 8)
    + years(
        "Bundesliga",
        [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2025],
        "DFL",
        2,
    )
    + years("FIFA Club World Cup", [2020], "FIFA", 5)
    + years("UEFA Super Cup", [2020], "UEFA", 3)
    + years("DFB-Pokal", [2016, 2019, 2020], "DFB", 2),
)
add(
    "lahm",
    years("FIFA World Cup", [2014], "FIFA", 10)
    + years("UEFA Champions League", [2013], "UEFA", 8)
    + years(
        "Bundesliga",
        [2003, 2005, 2006, 2008, 2010, 2013, 2014, 2015, 2016, 2017],
        "DFL",
        2,
    )
    + years("FIFA Club World Cup", [2013], "FIFA", 5),
)
add(
    "griezmann",
    years("FIFA World Cup", [2018], "FIFA", 10)
    + years("UEFA Nations League", [2021], "UEFA", 5)
    + years("UEFA Europa League", [2018], "UEFA", 6)
    + years("UEFA European Championship runner-up", [2016], "UEFA", 3)
    + years("La Liga", [2021], "Laliga", 2)
    + years("UEFA Euro Golden Boot", [2016], "UEFA", 4),
)
add(
    "mesut-ozil",
    years("FIFA World Cup", [2014], "FIFA", 10)
    + years("La Liga", [2012], "Laliga", 2)
    + years("FA Cup", [2014, 2015, 2017, 2020], "The FA", 2)
    + years("UEFA Cup", [2009], "UEFA", 6),
)
add(
    "chiellini",
    years("UEFA European Championship", [2020], "UEFA", 8)
    + years("Serie A", [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020], "Lega Serie A", 2)
    + years("FIFA World Cup runner-up", [2006], "FIFA", 4),
)
add(
    "dias",
    years("UEFA Champions League", [2023], "UEFA", 8)
    + years("Premier League", [2021, 2022, 2023, 2024], "Premier League", 2)
    + years("FIFA Club World Cup", [2023], "FIFA", 5)
    + years("UEFA Nations League", [2019], "UEFA", 5)
    + years("EFL Cup", [2021, 2024], "EFL", 2),
)
add(
    "bernardo-silva",
    years("UEFA Champions League", [2023], "UEFA", 8)
    + years("Premier League", [2018, 2019, 2021, 2022, 2023, 2024], "Premier League", 2)
    + years("FIFA Club World Cup", [2023], "FIFA", 5)
    + years("UEFA Nations League", [2019], "UEFA", 5),
)
add(
    "john-stones",
    years("UEFA Champions League", [2023], "UEFA", 8)
    + years("Premier League", [2018, 2019, 2021, 2022, 2023, 2024], "Premier League", 2)
    + years("FIFA Club World Cup", [2023], "FIFA", 5)
    + years("UEFA European Championship runner-up", [2021, 2024], "UEFA", 3),
)
add(
    "rice-d",
    years("FA Cup", [2020], "The FA", 2)
    + years("UEFA European Championship runner-up", [2021, 2024], "UEFA", 3)
    + years("FA Community Shield", [2023], "The FA", 1),
)
add(
    "palmer",
    years("UEFA Conference League", [2023], "UEFA", 4)
    + years("Premier League Player of the Season", [2024], "Premier League", 3)
    + years("PFA Young Player of the Year", [2024], "PFA", 3),
)
add(
    "ngolo-kante",
    years("FIFA World Cup", [2018], "FIFA", 10)
    + years("UEFA Champions League", [2021], "UEFA", 8)
    + years("Premier League", [2016, 2017], "Premier League", 2)
    + years("UEFA Europa League", [2019], "UEFA", 6)
    + years("FIFA Club World Cup", [2021], "FIFA", 5),
)
add(
    "thiago-silva",
    years("UEFA Champions League", [2021], "UEFA", 8)
    + years("Ligue 1", [2013, 2014, 2015, 2016, 2018, 2019, 2020], "Ligue 1", 2)
    + years("FIFA Club World Cup", [2011, 2021], "FIFA", 5)
    + years("Copa Libertadores", [2011], "CONMEBOL", 7),
)
add(
    "alphonso-davies",
    years("UEFA Champions League", [2020], "UEFA", 8)
    + years("Bundesliga", [2019, 2020, 2021, 2022, 2023, 2025], "DFL", 2)
    + years("FIFA Club World Cup", [2020], "FIFA", 5)
    + years("UEFA Super Cup", [2020], "UEFA", 3),
)
add(
    "joao-cancelo",
    years("Premier League", [2021, 2022], "Premier League", 2)
    + years("Serie A", [2019], "Lega Serie A", 2)
    + years("UEFA Nations League", [2019], "UEFA", 5)
    + years("DFB-Pokal", [2023], "DFB", 2),
)

# Basketball
add(
    "lebron",
    years("NBA Championship", [2012, 2013, 2016, 2020], "NBA", 8)
    + years("NBA MVP", [2009, 2010, 2012, 2013], "NBA", 6)
    + years("Olympic gold", [2008, 2012, 2024], "IOC", 6),
)
add(
    "curry",
    years("NBA Championship", [2015, 2017, 2018, 2022], "NBA", 8)
    + years("NBA MVP", [2015, 2016], "NBA", 6),
)
add(
    "jokic",
    years("NBA Championship", [2023], "NBA", 8)
    + years("NBA MVP", [2021, 2022, 2024], "NBA", 6),
)
add(
    "giannis",
    years("NBA Championship", [2021], "NBA", 8)
    + years("NBA MVP", [2019, 2020], "NBA", 6),
)
add(
    "doncic",
    years("EuroLeague Championship", [2018], "Euroleague Basketball", 6),
)
add("wembanyama", years("NBA Rookie of the Year", [2024], "NBA", 3))
add(
    "clark",
    years("WNBA Rookie of the Year", [2024], "WNBA", 3)
    + years("Olympic gold", [2024], "IOC", 6),
)
add(
    "wilson-ajuan",
    years("WNBA Championship", [2022, 2023], "WNBA", 8)
    + years("WNBA MVP", [2020, 2022, 2023, 2024], "WNBA", 6)
    + years("Olympic gold", [2021, 2024], "IOC", 6),
)
add(
    "jordan",
    years("NBA Championship", [1991, 1992, 1993, 1996, 1997, 1998], "NBA", 8)
    + years("NBA MVP", [1988, 1991, 1992, 1996, 1998], "NBA", 6)
    + years("Olympic gold", [1984, 1992], "IOC", 6),
)
add(
    "kobe",
    years("NBA Championship", [2000, 2001, 2002, 2009, 2010], "NBA", 8)
    + years("NBA MVP", [2008], "NBA", 6)
    + years("Olympic gold", [2008, 2012], "IOC", 6),
)
add(
    "shaq",
    years("NBA Championship", [2000, 2001, 2002, 2006], "NBA", 8)
    + years("NBA MVP", [2000], "NBA", 6),
)

# Tennis / F1 / Olympic sports
add("djokovic", counted("Grand Slam singles titles", 24, "ATP/ITF", 8))
add("federer", counted("Grand Slam singles titles", 20, "ATP/ITF", 8))
add("nadal", counted("Grand Slam singles titles", 22, "ATP/ITF", 8))
add(
    "alcaraz",
    counted("Grand Slam singles titles", 4, "ATP/ITF", 8)
    + years("ATP Year-End No. 1", [2022], "ATP", 5),
)
add("sinner", counted("Grand Slam singles titles", 4, "ATP/ITF", 8))
add("swiatek", counted("Grand Slam singles titles", 5, "WTA/ITF", 8))
add("serena", counted("Grand Slam singles titles", 23, "WTA/ITF", 8))
add("gauff", counted("Grand Slam singles titles", 1, "WTA/ITF", 8))
add("sabalenka", counted("Grand Slam singles titles", 3, "WTA/ITF", 8))

# Tennis legends / slam winners missing from the thin first catalog pass.
# Without these, Peak collapses to standing-only (or near-zero) and active
# top-10 players without majors outrank slam champions — which is nonsense.
add("sampras", counted("Grand Slam singles titles", 14, "ATP/ITF", 8))
add("agassi", counted("Grand Slam singles titles", 8, "ATP/ITF", 8))
add(
    "goran-ivanisevic",
    years("Wimbledon men's singles", [2001], "ATP / Wimbledon", 8),
)
add("graf", counted("Grand Slam singles titles", 22, "WTA/ITF", 8))
add("navratilova", counted("Grand Slam singles titles", 18, "WTA/ITF", 8))
add("borg", counted("Grand Slam singles titles", 11, "ATP/ITF", 8))
add("evert", counted("Grand Slam singles titles", 18, "WTA/ITF", 8))
add("court", counted("Grand Slam singles titles", 24, "ITF", 8))
add("king-b", counted("Grand Slam singles titles", 12, "ITF", 8))
add("lendl", counted("Grand Slam singles titles", 8, "ATP/ITF", 8))
add("mcenroe", counted("Grand Slam singles titles", 7, "ATP/ITF", 8))
add("connors", counted("Grand Slam singles titles", 8, "ATP/ITF", 8))
add("wilander", counted("Grand Slam singles titles", 7, "ATP/ITF", 8))
add("edberg", counted("Grand Slam singles titles", 6, "ATP/ITF", 8))
add("becker", counted("Grand Slam singles titles", 6, "ATP/ITF", 8))
add("jim-courier", counted("Grand Slam singles titles", 4, "ATP/ITF", 8))
add("marat-safin", counted("Grand Slam singles titles", 2, "ATP/ITF", 8))
add("lleyton-hewitt", counted("Grand Slam singles titles", 2, "ATP/ITF", 8))
add("andy-roddick", counted("Grand Slam singles titles", 1, "ATP/ITF", 8))
add("federer-active-peer", counted("Grand Slam singles titles", 3, "ATP/ITF", 8))  # Andy Murray
add("stan-wawrinka", counted("Grand Slam singles titles", 3, "ATP/ITF", 8))
add("gustavo-kuerten", counted("Grand Slam singles titles", 3, "ATP/ITF", 8))
add("seles", counted("Grand Slam singles titles", 9, "WTA/ITF", 8))
add("henin", counted("Grand Slam singles titles", 7, "WTA/ITF", 8))
add("clijsters", counted("Grand Slam singles titles", 4, "WTA/ITF", 8))
add("williams-venus", counted("Grand Slam singles titles", 7, "WTA/ITF", 8))
add("sharapova", counted("Grand Slam singles titles", 5, "WTA/ITF", 8))
add("hingis", counted("Grand Slam singles titles", 5, "WTA/ITF", 8))
add("jennifer-capriati", counted("Grand Slam singles titles", 3, "WTA/ITF", 8))
add(
    "medvedev",
    years("US Open men's singles", [2021], "ATP / USTA", 8),
)
# Active high-rank players without majors stay catalog-empty on purpose:
# Peak should not invent titles for Tsitsipas / Ruud / etc.

add("verstappen", counted("Formula 1 World Championships", 4, "FIA", 10))
add("hamilton", counted("Formula 1 World Championships", 7, "FIA", 10))
add("schumacher", counted("Formula 1 World Championships", 7, "FIA", 10))
add("senna", counted("Formula 1 World Championships", 3, "FIA", 10))
add("norris", counted("Formula 1 race wins", 8, "FIA", 3))
add("leclerc", counted("Formula 1 race wins", 8, "FIA", 3))
add("piastri", counted("Formula 1 race wins", 3, "FIA", 3))
add("russell", counted("Formula 1 race wins", 3, "FIA", 3))
add("phelps", counted("Olympic gold medals", 23, "IOC", 6))
add("ledecky", counted("Olympic gold medals", 9, "IOC", 6))
add(
    "biles",
    counted("Olympic gold medals", 7, "IOC", 6)
    + counted("World Championship gold medals", 23, "FIG", 5),
)
add(
    "bolt",
    counted("Olympic gold medals", 8, "IOC", 6)
    + counted("World Championship gold medals", 11, "World Athletics", 5),
)
add(
    "kipchoge",
    years("Olympic gold", [2016, 2021], "IOC", 6)
    + years("Berlin Marathon world record", [2018, 2022], "World Athletics", 5),
)
add(
    "duplantis",
    years("Olympic gold", [2021, 2024], "IOC", 6)
    + years("World Championship gold", [2022, 2023], "World Athletics", 5),
)
add("marchand", counted("Olympic gold medals", 4, "IOC", 6))
add("mcintosh", counted("Olympic gold medals", 3, "IOC", 6))

# Signature peak game/event for curated stars (year + particular match or final).
PEAK_MOMENTS = {
    "messi": {
        "year": 2022,
        "game": "FIFA World Cup final vs France (Lusail Stadium)",
        "source": "FIFA",
    },
    "ronaldo": {
        "year": 2017,
        "game": "UEFA Champions League final vs Juventus (Cardiff)",
        "source": "UEFA",
    },
    "mbappe": {
        "year": 2018,
        "game": "FIFA World Cup final vs Croatia (Luzhniki Stadium)",
        "source": "FIFA",
    },
    "haaland": {
        "year": 2023,
        "game": "UEFA Champions League final vs Inter Milan (Istanbul)",
        "source": "UEFA",
    },
    "neymar": {
        "year": 2016,
        "game": "Olympic men's football gold-medal match vs Germany (Rio)",
        "source": "IOC",
    },
    "modric": {
        "year": 2018,
        "game": "FIFA World Cup final vs France (Luzhniki Stadium)",
        "source": "FIFA",
    },
    "benzema": {
        "year": 2022,
        "game": "UEFA Champions League final vs Liverpool (Paris)",
        "source": "UEFA",
    },
    "salah": {
        "year": 2019,
        "game": "UEFA Champions League final vs Tottenham (Madrid)",
        "source": "UEFA",
    },
    "van-dijk": {
        "year": 2019,
        "game": "UEFA Champions League final vs Tottenham (Madrid)",
        "source": "UEFA",
    },
    "alisson-becker": {
        "year": 2019,
        "game": "UEFA Champions League final vs Tottenham (Madrid)",
        "source": "UEFA",
    },
    "neuer": {
        "year": 2014,
        "game": "FIFA World Cup final vs Argentina (Rio de Janeiro)",
        "source": "FIFA",
    },
    "toni-kroos": {
        "year": 2014,
        "game": "FIFA World Cup final vs Argentina (Rio de Janeiro)",
        "source": "FIFA",
    },
    "griezmann": {
        "year": 2018,
        "game": "FIFA World Cup final vs Croatia (Luzhniki Stadium)",
        "source": "FIFA",
    },
    "ngolo-kante": {
        "year": 2018,
        "game": "FIFA World Cup final vs Croatia (Luzhniki Stadium)",
        "source": "FIFA",
    },
    "chiellini": {
        "year": 2021,
        "game": "UEFA Euro 2020 final vs England (Wembley)",
        "source": "UEFA",
    },
    "dias": {
        "year": 2023,
        "game": "UEFA Champions League final vs Inter Milan (Istanbul)",
        "source": "UEFA",
    },

    "vinicius": {
        "year": 2022,
        "game": "UEFA Champions League final vs Liverpool (Paris)",
        "source": "UEFA",
    },
    "bellingham": {
        "year": 2024,
        "game": "UEFA Champions League final vs Borussia Dortmund (London)",
        "source": "UEFA",
    },
    "jordan": {
        "year": 1998,
        "game": "NBA Finals Game 6 vs Utah Jazz (The Last Dance)",
        "source": "NBA",
    },
    "lebron": {
        "year": 2016,
        "game": "NBA Finals Game 7 vs Golden State Warriors",
        "source": "NBA",
    },
    "kobe": {
        "year": 2010,
        "game": "NBA Finals Game 7 vs Boston Celtics",
        "source": "NBA",
    },
    "federer": {
        "year": 2006,
        "game": "Wimbledon men's singles final vs Rafael Nadal (opened 6–0; fourth straight title)",
        "source": "ATP / Wimbledon",
    },
    "nadal": {
        "year": 2008,
        "game": "Wimbledon men's singles final vs Roger Federer",
        "source": "ATP / Wimbledon",
    },
    "djokovic": {
        "year": 2011,
        "game": "US Open men's singles final vs Rafael Nadal",
        "source": "ATP / USTA",
    },
    "sampras": {
        "year": 1999,
        "game": "Wimbledon men's singles final vs Andre Agassi",
        "source": "ATP / Wimbledon",
    },
    "agassi": {
        "year": 1999,
        "game": "French Open men's singles final vs Andrei Medvedev (Career Slam)",
        "source": "ATP / FFT",
    },
    "goran-ivanisevic": {
        "year": 2001,
        "game": "Wimbledon men's singles final vs Patrick Rafter",
        "source": "ATP / Wimbledon",
    },
    "graf": {
        "year": 1988,
        "game": "Olympic / Calendar Golden Slam season peak",
        "source": "WTA / ITF / IOC",
    },
    "navratilova": {
        "year": 1983,
        "game": "Peak dominance season (three majors; Wimbledon title run)",
        "source": "WTA / ITF",
    },
    "borg": {
        "year": 1980,
        "game": "Wimbledon men's singles final vs John McEnroe",
        "source": "ATP / Wimbledon",
    },
    "serena": {
        "year": 2012,
        "game": "Wimbledon women's singles final vs Agnieszka Radwańska",
        "source": "WTA / Wimbledon",
    },
    "hamilton": {
        "year": 2020,
        "game": "Turkish Grand Prix (7th world title sealed)",
        "source": "FIA Formula 1",
    },
    "verstappen": {
        "year": 2021,
        "game": "Abu Dhabi Grand Prix (first world title)",
        "source": "FIA Formula 1",
    },
    "schumacher": {
        "year": 2004,
        "game": "Belgian Grand Prix era peak / 7th world championship season",
        "source": "FIA Formula 1",
    },
    "bolt": {
        "year": 2012,
        "game": "Olympic 100 m final (London)",
        "source": "IOC",
    },
    "pele": {
        "year": 1970,
        "game": "FIFA World Cup final vs Italy (Mexico City)",
        "source": "FIFA",
    },
    "maradona": {
        "year": 1986,
        "game": "FIFA World Cup quarter-final vs England (Hand of God / Goal of the Century)",
        "source": "FIFA",
    },
    "ali": {
        "year": 1974,
        "game": "The Rumble in the Jungle vs George Foreman (Kinshasa)",
        "source": "Boxing records",
    },
    "tiger": {
        "year": 2000,
        "game": "US Open (Pebble Beach) — major season peak",
        "source": "USGA",
    },
    "phelps": {
        "year": 2008,
        "game": "Olympic 100 m butterfly final (Beijing, 8 golds)",
        "source": "IOC",
    },
    # Fill gaps for rising / undated-catalog athletes
    "leclerc": {
        "year": 2019,
        "game": "Belgian Grand Prix (first Formula 1 win)",
        "source": "FIA Formula 1",
    },
    "norris": {
        "year": 2024,
        "game": "Miami Grand Prix (first Formula 1 win)",
        "source": "FIA Formula 1",
    },
    "russell": {
        "year": 2022,
        "game": "São Paulo Grand Prix (first Formula 1 win)",
        "source": "FIA Formula 1",
    },
    "piastri": {
        "year": 2024,
        "game": "Hungarian Grand Prix (first Formula 1 win)",
        "source": "FIA Formula 1",
    },
    "stroll": {
        "year": 2020,
        "game": "Turkish Grand Prix podium season peak",
        "source": "FIA Formula 1",
    },
    "tsunoda": {
        "year": 2021,
        "game": "Abu Dhabi Grand Prix (rookie points haul)",
        "source": "FIA Formula 1",
    },
    "lawson": {
        "year": 2024,
        "game": "United States Grand Prix weekend (RB stand-in peak)",
        "source": "FIA Formula 1",
    },
    "mcintosh": {
        "year": 2024,
        "game": "Olympic 200 m butterfly final (Paris)",
        "source": "IOC",
    },
    "marchand": {
        "year": 2024,
        "game": "Olympic 400 m individual medley final (Paris)",
        "source": "IOC",
    },
    "gidsel": {
        "year": 2024,
        "game": "Olympic men's handball final (Paris)",
        "source": "IOC",
    },
    "zion": {
        "year": 2020,
        "game": "NBA All-Star / breakout Pelicans season",
        "source": "NBA",
    },
    "morant": {
        "year": 2022,
        "game": "NBA playoff series vs Golden State Warriors",
        "source": "NBA",
    },
    "cade": {
        "year": 2022,
        "game": "NBA Rookie of the Year season peak",
        "source": "NBA",
    },
    "paolo": {
        "year": 2023,
        "game": "NBA Rookie of the Year season peak",
        "source": "NBA",
    },
    "scottie": {
        "year": 2022,
        "game": "NBA Rookie of the Year season",
        "source": "NBA",
    },
    "haliburton": {
        "year": 2024,
        "game": "NBA Eastern Conference finals (Pacers)",
        "source": "NBA",
    },
    "lamelo": {
        "year": 2021,
        "game": "NBA Rookie of the Year season",
        "source": "NBA",
    },
    "elliott": {
        "year": 2020,
        "game": "NASCAR Cup Series championship-clinching race",
        "source": "NASCAR",
    },
    "evenepoel": {
        "year": 2022,
        "game": "Vuelta a España overall victory",
        "source": "UCI",
    },
    "pidcock": {
        "year": 2022,
        "game": "Strade Bianche / Olympic MTB gold season",
        "source": "UCI / IOC",
    },
    "milan": {
        "year": 2024,
        "game": "Tour de France stage sprint wins",
        "source": "ASO / UCI",
    },
    "isak": {
        "year": 2024,
        "game": "Premier League breakout season (Newcastle)",
        "source": "Premier League",
    },
    "michael-olise": {
        "year": 2024,
        "game": "UEFA Champions League nights with Bayern Munich",
        "source": "UEFA",
    },
    "bol": {
        "year": 2023,
        "game": "World Championship 400 m hurdles final",
        "source": "World Athletics",
    },
    "topuria": {
        "year": 2024,
        "game": "UFC featherweight title fight vs Alexander Volkanovski",
        "source": "UFC",
    },
    "ko": {
        "year": 2015,
        "game": "Evian Championship major win / world No. 1 season",
        "source": "LPGA",
    },
    "scheffler": {
        "year": 2024,
        "game": "Masters Tournament victory (Augusta)",
        "source": "Masters / PGA Tour",
    },
    "nelly": {
        "year": 2021,
        "game": "Women's PGA Championship major win",
        "source": "LPGA",
    },
    "rice-d": {
        "year": 2023,
        "game": "UEFA Europa Conference League final (West Ham)",
        "source": "UEFA",
    },
    "havertz": {
        "year": 2021,
        "game": "UEFA Champions League final vs Manchester City",
        "source": "UEFA",
    },
    "alvarez": {
        "year": 2022,
        "game": "FIFA World Cup final vs France (Lusail)",
        "source": "FIFA",
    },
    "kvaratskhelia": {
        "year": 2023,
        "game": "Serie A title season with Napoli",
        "source": "Lega Serie A",
    },
    "camavinga": {
        "year": 2022,
        "game": "UEFA Champions League final vs Liverpool (Paris)",
        "source": "UEFA",
    },
    "gabriel-martinelli": {
        "year": 2023,
        "game": "Premier League title race season with Arsenal",
        "source": "Premier League",
    },
    "saliba": {
        "year": 2023,
        "game": "Premier League title race season with Arsenal",
        "source": "Premier League",
    },
    "palmer": {
        "year": 2024,
        "game": "Premier League breakout season (Chelsea)",
        "source": "Premier League",
    },
    "tchouameni": {
        "year": 2022,
        "game": "FIFA World Cup final vs Argentina",
        "source": "FIFA",
    },
    "guler": {
        "year": 2024,
        "game": "UEFA Champions League nights with Real Madrid",
        "source": "UEFA",
    },
    "doue": {
        "year": 2025,
        "game": "UEFA Champions League final with PSG",
        "source": "UEFA",
    },
    "russo": {
        "year": 2022,
        "game": "UEFA Women's Euro final (England)",
        "source": "UEFA",
    },
    "shaw": {
        "year": 2022,
        "game": "UEFA Women's Euro final (England)",
        "source": "UEFA",
    },
    "bonmati2": {
        "year": 2023,
        "game": "FIFA Women's World Cup final",
        "source": "FIFA",
    },
    "richardson": {
        "year": 2023,
        "game": "World Championship 100 m final",
        "source": "World Athletics",
    },
    "gout": {
        "year": 2024,
        "game": "Olympic 200 m final (Paris)",
        "source": "IOC",
    },
    "alfred": {
        "year": 2024,
        "game": "Olympic 100 m final (Paris)",
        "source": "IOC",
    },
    "harimoto": {
        "year": 2021,
        "game": "Olympic team table tennis medal run (Tokyo)",
        "source": "IOC",
    },
    "tatis": {
        "year": 2021,
        "game": "MLB All-Star / Padres breakout season",
        "source": "MLB",
    },
    "valieva3": {
        "year": 2022,
        "game": "Olympic team event (Beijing)",
        "source": "IOC",
    },
    "sinner": {
        "year": 2024,
        "game": "Australian Open men's singles final",
        "source": "ATP / ITF",
    },
    "swiatek": {
        "year": 2022,
        "game": "French Open women's singles final",
        "source": "WTA / ITF",
    },
    "gauff": {
        "year": 2023,
        "game": "US Open women's singles final",
        "source": "WTA / USTA",
    },
    "sabalenka": {
        "year": 2023,
        "game": "Australian Open women's singles final",
        "source": "WTA / ITF",
    },
    "ledecky": {
        "year": 2021,
        "game": "Olympic 800 m freestyle final (Tokyo)",
        "source": "IOC",
    },
    "biles": {
        "year": 2016,
        "game": "Olympic all-around final (Rio)",
        "source": "IOC",
    },
    "senna": {
        "year": 1991,
        "game": "Brazilian Grand Prix / world championship season",
        "source": "FIA Formula 1",
    },
    "adam-peaty": {
        "year": 2016,
        "game": "Olympic 100 m breaststroke final (Rio)",
        "source": "IOC",
    },
    "yuna-kim": {
        "year": 2010,
        "game": "Olympic ladies' singles free skate (Vancouver)",
        "source": "IOC",
    },
    "michael-johnson": {
        "year": 1996,
        "game": "Olympic 200 m / 400 m finals (Atlanta)",
        "source": "IOC",
    },
    "ronaldo-nazario": {
        "year": 2002,
        "game": "FIFA World Cup final vs Germany",
        "source": "FIFA",
    },
}


def is_game_like(title: str) -> bool:
    t = title.lower()
    awardish = (
        "ballon" in t
        or "mvp" in t
        or "golden" in t
        or "player of the year" in t
        or "the best" in t
        or "kopa" in t
        or "boy" in t
    )
    if awardish:
        return False
    keys = (
        "world cup",
        "champions league",
        "olympic",
        "final",
        "wimbledon",
        "open",
        "super bowl",
        "stanley",
        "nba",
        "championship",
        "copa",
        "euro",
        "nations league",
        "grand prix",
        "tour de france",
        "world championship",
    )
    return any(k in t for k in keys)


def derive_peak_moment(majors: list[dict]) -> dict | None:
    dated = [m for m in majors if m.get("year")]
    if not dated:
        return None
    games = [m for m in dated if is_game_like(m["title"])]
    pool = games or dated
    pool.sort(key=lambda m: (m["weight"], m["year"]), reverse=True)
    best = pool[0]
    title = best["title"]
    game = title
    low = title.lower()
    if "final" not in low and any(
        k in low
        for k in (
            "world cup",
            "champions league",
            "copa",
            "euro",
            "nba",
            "stanley",
            "super bowl",
        )
    ):
        game = f"{title} final"
    elif "olympic" in low and "final" not in low:
        game = f"{title} — Olympic final / gold-medal event"
    return {"year": best["year"], "game": game, "source": best["source"]}


catalog = {
    "version": 1,
    "note": "Curated major titles supplementing incomplete Wikidata P166. Each item has an explicit source. Used for major-title scoring, peak standing, and peak-game context.",
    "athletes": {},
}

for athlete_id, majors_raw in athletes.items():
    majors = []
    for item in majors_raw:
        count = item.get("count") or 1
        weight = item["weight"]
        majors.append(
            {
                "title": item["title"],
                "year": item.get("year"),
                "count": count if item.get("count") else None,
                "source": item["source"],
                "weight": weight,
                "points": count * weight,
            }
        )
    peak_moment = PEAK_MOMENTS.get(athlete_id) or derive_peak_moment(majors)
    entry = {
        "majors": majors,
        "majorPoints": sum(m["points"] for m in majors),
        "majorCount": sum((m["count"] or 1) for m in majors),
    }
    if peak_moment:
        entry["peakMoment"] = peak_moment
    catalog["athletes"][athlete_id] = entry

# Peak-only entries for athletes who are not yet in the majors list.
for athlete_id, peak in PEAK_MOMENTS.items():
    existing = catalog["athletes"].get(athlete_id)
    if existing is None:
        catalog["athletes"][athlete_id] = {
            "majors": [],
            "majorPoints": 0,
            "majorCount": 0,
            "peakMoment": peak,
        }
    elif not existing.get("peakMoment"):
        existing["peakMoment"] = peak

payload = json.dumps(catalog, indent=2) + "\n"
out = ROOT / "data" / "title-catalog.json"
out.write_text(payload)
public_out = ROOT / "public" / "title-catalog.json"
public_out.parent.mkdir(parents=True, exist_ok=True)
public_out.write_text(payload)
print(f"Wrote {len(catalog['athletes'])} athletes -> {out}")
print(f"Also wrote {public_out}")
print(
    "mbappe",
    catalog["athletes"]["mbappe"]["majorPoints"],
    catalog["athletes"]["mbappe"]["majorCount"],
)
print(
    "messi",
    catalog["athletes"]["messi"]["majorPoints"],
    catalog["athletes"]["messi"]["majorCount"],
)
