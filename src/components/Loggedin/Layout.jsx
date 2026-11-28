import { Outlet } from "react-router-dom"
import Navbar from './Navbar'
import layout from '@/css/LoggedIn/Layout.module.css'
import { supabase } from "../../services/supabase"
import { useEffect, useRef, useState } from "react"
import ChatNotification from "./Messages/ChatNotification"
import { UserAuth } from "../../AuthContext"
import MatchNotification from "./Matches/MatchNotification"


const Layout = () => {
    const [chatMounted, setchatMounted] = useState(false); //if chatQuery is mounted or not
    const [preview, setPreview] = useState([]) //preview array for notifications
    const [matches, setMatches] = useState([]) //list of matched users.
    const [loading, setLoading] = useState(true); 
    const {session} = UserAuth();
    const profileURLS = useRef([]);
    const [chats,setChats] = useState([]);
    const [newMatches, setNewMatches] = useState([])

    useEffect(()=>{
        const fetchUsers = async ()=> {
            const { data, error } = await supabase
            .from('matches')
            .select(`
                id,
                user1_id,
                user2_id,
                user1:profiles!user1_id(*),
                user2:profiles!user2_id(*)     
            `);
            if(error) console.error(error);

            const profileNames = [];

            data.forEach((match)=>{
                const matchedUser = match.user1_id === session.user.id ? match.user2 : match.user1;
                if(!profileURLS.current.some((profile)=>profile?.id===matchedUser.id)) {
                    //undefined paths are "" not null with supabase
                    profileURLS.current.push({id:matchedUser.id,path:matchedUser.profile_picture_name ? matchedUser.profile_picture_name : ""})
                    profileNames.push(matchedUser.profile_picture_name);
                }
            })

            if(profileNames.length) {
                const {data:URLData, error:URLError } = await supabase.storage.from('Profile_Picture')
                .createSignedUrls(profileNames, 3600);
                if(URLError) return console.error(URLError);
                profileURLS.current.forEach((profile)=> profile.profileLink = URLData.find(url=>url.path===profile.path).signedUrl)
            }

            setMatches(data);
            setLoading(false)
        }
        fetchUsers();

        const channel = supabase
        .channel("matchesListener")
        .on("postgres_changes", {event: "INSERT", schema: "public", table: "matches",},
        async (payload) => {

            const newMatchRow = payload.new;

            const {data:MatchDataUsers, error} = await supabase.from(`profiles`)
            .select("*").in("id",[newMatchRow.user1_id,newMatchRow.user2_id])

            if(error) return;

            //make new match row
            const formattedNewMatchRow = {
                id:newMatchRow.id,
                user1_id:newMatchRow.user1_id,
                user2_id:newMatchRow.user2_id,
                user1:MatchDataUsers.find(user=>user.id===newMatchRow.user1_id),
                user2:MatchDataUsers.find(user=>user.id===newMatchRow.user2_id)
            }

            const newMatchUser = formattedNewMatchRow.user1_id === session.user.id ? formattedNewMatchRow.user2 : formattedNewMatchRow.user1; 

            //get the matches picture
            let profilelink = null;
            if(newMatchUser.profile_picture_name) {
                const { data:signedURL, error:URLerror } = await supabase
                .storage
                .from('Profile_Picture')
                .createSignedUrl(newMatchUser.profile_picture_name, 3600)

                if(URLerror) return console.error(URLerror);
                profilelink = signedURL.signedUrl;
                //set the values to match and profileurls
                //if profileurl doesn't already contain it. handles match rematch.
                if(!profileURLS.current.some(url=>url.id===newMatchUser.id)) {
                    profileURLS.current.push({id:newMatchUser.id,profileLink:profilelink,path:newMatchUser.profile_picture_name})
                }
            } else {
                if(!profileURLS.current.some(url=>url.id===newMatchUser.id)) {
                    profileURLS.current.push({id:newMatchUser.id,profileLink:null,path:""})
                }
            }
            //main match list for chats, chatlist, matchinfo etc
            setMatches((prev)=>[...prev, formattedNewMatchRow]);

             //create a chat with default values based on match row
             //required if match sends messages after or before chatquery does its fetch
            const newChatRow = {
                match_id: formattedNewMatchRow.id,
                user1_id: formattedNewMatchRow.user1_id,
                user2_id: formattedNewMatchRow.user2_id,
                user1: formattedNewMatchRow.user1,
                user2: formattedNewMatchRow.user2,
                last_message_content: null,
                last_message_sender: null,
                last_message_read: true,
                last_message_time: null,
                user1_unread_count: 0,
                user2_unread_count: 0,
                is_unread_for_me: false,
                my_unread_count: 0,
                matchPicture: profilelink
            }

            //set new default chat row
            setChats((prev)=>[newChatRow, ...prev])

            //for newmatch notification
            setNewMatches(prev=>[...prev,{...formattedNewMatchRow, matchPicture:profilelink}]);
        }
      )

      channel.on("postgres_changes", {event: "DELETE", schema: "public", table: "matches",},
         (payload) => {
            const deletedRow = payload.old;
            setMatches(prev=>prev.filter(match=>match.id!==deletedRow.id))
            setChats(prev=>prev.filter(chat=>chat.match_id!==deletedRow.id))
         })

      channel.subscribe();
        return () => supabase.removeChannel(channel);
    },[])

    //this useeffect creates a realtime listener on the message table for inserts. similar to global one in chatQuery
    //to prevent two listeners at once this checks if the chat is mounted before executing
    //watches loading as well because its dependent on matched users for logic 
    useEffect(()=>{
        if(chatMounted || loading) return;

        const channel = supabase.channel(`globalChatsLayout`)
                .on('postgres_changes',
                    { event: 'INSERT', schema: 'public', table: 'messages'},
                     (payload) => {
                        //create a custom row based on the message recieved that includes necessary data to show a notification 
                        const latestRow = payload.new;
                        const matchInfo = matches.find((row)=>row.id===latestRow.match_id);
                        const matchPicture = profileURLS.current.find((profile)=>profile.id===latestRow.sender_id)
                        const editedRow = {...latestRow, 
                            user1_id:matchInfo.user1_id,
                            user2_id:matchInfo.user2_id,
                            user1:matchInfo.user1,
                            user2:matchInfo.user2,
                            last_message_content:latestRow.content,
                            matchPicture:matchPicture.profileLink
                        }
                        //sets the notification array
                        setPreview((prev)=>[...prev,editedRow])
                     }).subscribe();
        
        return () => supabase.removeChannel(channel);
                     
    },[chatMounted,loading,matches])
    
    if(loading) return <div>loading...</div>

    return(
    <div className={layout.main}>
        <ChatNotification preview={preview} setPreview={setPreview}/>
        <MatchNotification newMatches={newMatches} setNewMatches={setNewMatches}/>
        <Navbar/>
        <Outlet context={{setchatMounted,preview,setPreview,profileURLS,chats,setChats,matches}}/>
    </div>
    )
}

export default Layout