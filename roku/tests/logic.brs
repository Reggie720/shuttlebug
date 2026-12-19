sub Main()
    episodes = [{id:"e1",kind:"TV",title:"First",series:"Show",season:invalid,episode:1},{id:"e2",kind:"TV",title:"Second",series:"Show",season:invalid,episode:2},{id:"film",kind:"Movies",title:"Film"}]
    require(BrowseEntries(episodes,"","","").Count() = 2,"Movies and TV sections")
    require(BrowseEntries(episodes,"TV","","").Count() = 1,"episodes grouped by show")
    require(BrowseEntries(episodes,"TV","Show","")[0].title = "Episodes (season unspecified)","no invented season")
    require(BrowseEntries(episodes,"TV","Show","Episodes (season unspecified)").Count() = 2,"all cleared episodes preserved")
    require(BrowseEntries(episodes,"Movies","","").Count() = 1,"movies separate")
    item = {id:"one", title:"Big Buck Bunny",genre:"Animation",description:"A gentle rabbit",license:"CC BY 3.0",licenseUrl:"https://license",rights:"https://rights",source:"https://source",credit:"Creator",changes:"Unchanged"}
    rights = [{id:"one",rightsStatus:"reviewed",license:item.license,licenseUrl:item.licenseUrl,rights:item.rights,source:item.source,credit:item.credit,changes:item.changes}]
    require(ClearedItems([item],rights).Count() = 1,"cleared title")
    duplicate = [rights[0], rights[0]]
    require(ClearedItems([item],duplicate).Count() = 0,"duplicate rights rejected")
    require(ClearedItems([item],[invalid,"bad",42]).Count() = 0,"malformed records rejected")
    rights[0].rightsStatus = "hold"
    require(ClearedItems([item],rights).Count() = 0,"revoked title")
    rights[0].rightsStatus = "reviewed"
    rights[0].license = "different"
    require(ClearedItems([item],rights).Count() = 0,"changed license")
    require(ClearedItems([item],invalid).Count() = 0,"offline fail closed")
    require(FilterTitles([item],"bUnNy",{},false).Count() = 1,"case insensitive search")
    require(FilterTitles([item],"rabbit",{},false).Count() = 1,"description search")
    require(FilterTitles([item],"missing",{},false).Count() = 0,"empty search result")
    require(FilterTitles([item],"",{},true).Count() = 0,"empty favorites")
    favorites = ToggleFavorite({},"one")
    require(FilterTitles([item],"",favorites,true).Count() = 1,"saved favorite")
    favorites = ToggleFavorite(favorites,"one")
    require(FilterTitles([item],"",favorites,true).Count() = 0,"removed favorite")
    for each sequence in ["preroll","midroll"]
        pod = TestAdPod(sequence)
        require(pod.renderSequence = sequence,"ad sequence")
        require(pod.ads[0].streams[0].url = "pkg:/media/test-commercial.mp4","local creative only")
        require(pod.tracking.Count() = 0,"no pod beacons")
        require(pod.ads[0].streams[0].tracking.Count() = 0,"no impression beacons")
        require(pod.duration = 5,"five second test")
    end for
    item.duration = 600
    require(CleanPositions({one:42},[item]).one = 42,"valid bookmark")
    require(CleanPositions({one:"bad"},[item]).Count() = 0,"corrupt bookmark")
    require(CleanPositions({one:9999},[item]).Count() = 0,"out of range bookmark")
    require(CleanPositions({one:-1},[item]).Count() = 0,"negative bookmark")
    require(CleanPositions({unknown:42},[item]).Count() = 0,"removed title bookmark")
    shows = [{id:"episode",kind:"TV",series:"Show",title:"Episode",description:"A documentary episode",genre:"Documentary",duration:90,image:"https://example.com/art",episode:1,season:invalid,added:"2026-12-19"}]
    films = [{id:"movie",kind:"Movies",title:"Film",genre:"Drama",duration:120,year:2000,added:"2026-11-20"}]
    require(CleanHistory(["movie","movie",42,invalid]).Count() = 1,"history is bounded and sanitized")
    require(FilterTitles(shows,"show",{},false).Count() = 1,"series search")
    shelves = HomeShelves(films, {movie:true}, {movie:30}, ["movie","held"])
    require(shelves[0].title = "Continue Watching","resume shelf first")
    require(shelves[2].title = "Newly Added Movies","dated new movies")
    require(shelves[shelves.Count()-1].items.Count() = 1,"history excludes unavailable titles")
    episodeShelves = HomeShelves(shows,{}, {}, [])
    require(episodeShelves[0].title = "Newly Added Episodes","dated new episodes are surfaced")
    require(episodeShelves[0].items[0].title = "Episode","new episode is visible on home")
    require(episodeShelves[1].title = "TV Shows","TV series browse remains available")
    require(HomeShelves([],{}, {}, []).Count() = 0,"no empty or fabricated shelves")
    require(HomeShelves(shows,{}, {}, [])[0].items[0].folder,"TV series cards group episodes")
    require(Instr(1,TitleMetadata(films[0]),"2000") > 0,"verified year displayed")
    print "PASS BrightScript rights gate, revocation, search, favorites and unpaid ad pod logic"
end sub

sub require(condition as boolean, label as string)
    if not condition
        print "FAIL " + label
        stop
    end if
end sub
