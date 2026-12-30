'use strict';
// No offers on Basic Launch. Honor the remaining time of a previously earned boost.
const Ads={
 disabled:true,busy:false,ready:false,
 init(){},update(){},
 endBoost(){S.bootsNext=S.playTime+CONFIG.adInterval;save();}
};
