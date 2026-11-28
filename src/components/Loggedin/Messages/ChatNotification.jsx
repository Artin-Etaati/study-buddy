import { useEffect, useState } from 'react';
import classes from './ChatNotification.module.css';
import { UserAuth } from '../../../AuthContext';
import defaultAvatar from '@/assets/default-avatar.png';
import { useNavigate } from 'react-router-dom';

export default function ChatNotification({preview, setPreview}) {
  //takes props as thats the only way to pass down the preview data from layout

  const [isVisible, setIsVisible] = useState(false);
  const {session} = UserAuth();
  const currentPreview = preview[0];
  const navigate = useNavigate();

  const handleNotification = () => {
    setPreview((prev)=>prev.slice(1))
    setIsVisible(false);
  }

  //this useeffect is to check if a notification needs to be shown
  //if yes it will take the preview array and display the most recent one as a notification for 4 seconds
  useEffect(() => {
    if (!currentPreview) {
      setIsVisible(false);
      return;
    }

    setIsVisible(true);

    const timer = setTimeout(() => {
      handleNotification();
    }, 4000);

    return () => clearTimeout(timer);
  }, [currentPreview]); 

  if(!currentPreview) {return}

  //for profile pic and name
   const matchedUser = session.user.id===currentPreview.user1_id ? currentPreview.user2 : currentPreview.user1; 
   const content = currentPreview.last_message_content;

  //if visible show the notification
  return (isVisible && (
      <div className={classes.notification + " " + (isVisible ? classes.visible : '')}>
        <div className={classes.linkArea} onClick={() => {handleNotification();navigate(`/messages/${matchedUser.id}`);}}>
          <img
            src={currentPreview.matchPicture || defaultAvatar}
            alt={`${matchedUser.first_name}'s picture`}
            className={classes.picture}
          />

          <div className={classes.content}>
            <h4 className={classes.senderName}>
              {matchedUser.first_name}
            </h4>
            <p className={classes.message}>
              {content}
            </p>
          </div>
        </div>
      {/*button for dismissing the notification */}
        <button
        onClick={handleNotification}
        className={classes.closeButton}>
          X
        </button>
    </div>
  ));
}