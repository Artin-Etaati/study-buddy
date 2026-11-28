import { useEffect, useState } from 'react';
import { UserAuth } from '../../../AuthContext';
import defaultAvatar from '@/assets/default-avatar.png';
import { useNavigate } from 'react-router-dom';
import classes from '../Messages/Notification.module.css'

export default function MatchNotification ({newMatches,setNewMatches}) {

  const [isVisible, setIsVisible] = useState(false);
  const {session} = UserAuth();
  const currentMatch = newMatches[0];
  const navigate = useNavigate();

  const handleNewMatch = () => {
    setNewMatches((prev)=>prev.slice(1))
    setIsVisible(false);
  }

  useEffect(() => {
    if (!currentMatch) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);

    const timer = setTimeout(() => {
      handleNewMatch();
    }, 4000);

    return () => clearTimeout(timer);
  }, [currentMatch]); 

  if(!currentMatch) {return}

  //for profile pic and name
   const matchedUser = session.user.id===currentMatch.user1_id ? currentMatch.user2 : currentMatch.user1; 

  //if visible show the notification
  return (isVisible && (
      <div className={classes.notification + " " + classes.visible + " " + classes.matchNotification}>
        <div className={classes.linkArea} onClick={() => {handleNewMatch();navigate(`/messages/${matchedUser.id}`);}}>
          <img
            src={currentMatch.matchPicture || defaultAvatar}
            alt={`${matchedUser.first_name}'s picture`}
            className={classes.picture}
          />

          <div className={classes.content}>
            <h4 className={classes.senderName}>
              MATCH MADE
            </h4>
            <p>{`Click here to chat with ${matchedUser.first_name} now!`}</p>
          </div>
        </div>
      {/*button for dismissing the notification */}
        <button
        onClick={handleNewMatch}
        className={classes.closeButton}>
          X
        </button>
    </div>
  ));
}