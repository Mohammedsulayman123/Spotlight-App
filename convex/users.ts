import { Id } from "./_generated/dataModel";
import { mutation, MutationCtx, query, QueryCtx } from "./_generated/server";
import { v } from "convex/values";

// Create a new task with the given text
export const createUser = mutation({
    args:{
        username: v.string(),
        fullname: v.string(),
        image: v.string(),
        bio: v.optional(v.string()),
        email:v.string(),
        clerkId: v.string(),
    },
    
    handler:async(ctx,args) =>{

        const existingUser = await ctx.db.query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId",args.clerkId))
        .first()



        if(existingUser) return;
        await ctx.db.insert("users",{
            username: args.username,
            fullname: args.fullname,
            email: args.email,
            bio: args.bio,
            image: args.image,
            clerkId: args.clerkId,
            followers: 0,
            following: 0,
            posts: 0,
        })
    }
});
export const getuserByClerkId= query({
    args: {clerkId: v.string() },
    handler: async (ctx, args) => {
        const user = await ctx.db
            .query("users")
            .withIndex("by_clerk_id",(q) => q.eq("clerkId", args.clerkId))
            .unique();

            return user;
    },
    
});

export const updateProfile = mutation({ args:{
    fullname: v.string(),
    bio: v.optional(v.string())
   
},
handler: async (ctx, args)=>{
    const currentUser = await getAuthenticatedUser(ctx);

    if (!currentUser) {
        throw new Error("Unauthorized");
    }

    await ctx.db.patch(currentUser._id, {
        fullname: args.fullname,
        bio: args.bio,
    });
},
});

// Helper function to get authenticated user
export async function getAuthenticatedUser(ctx: QueryCtx | MutationCtx) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const currentUser = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
        .first();

    return currentUser;
}

export const getUserProfile = query({
    args: {id: v.id("users")},
    handler:async (ctx, args) => {
        const user = await ctx.db.get(args.id);
        if(!user) throw new Error("User not found")
            return user;
    }
});

export const isFollowing = query ({
    args: { followingid: v.id("users") },
    handler: async (ctx,args) => {
        const currentUser = await getAuthenticatedUser(ctx);

        if (!currentUser) return false;

        const follow = await ctx.db
            .query("follows")
            .withIndex("by_both", (q) =>
                q.eq("followerId", currentUser._id).eq("followingId", args.followingid))
            .first();
        return !!follow;
    },
    
});

export const toggleFollow = mutation({
    args:{ followingId: v.id("users")},
    handler: async(ctx,args) => {
        const currentUser = await getAuthenticatedUser(ctx);

        if (!currentUser) throw new Error("Unauthorized");

        const existing = await ctx.db
            .query("follows")
            .withIndex("by_both", (q) =>
                q.eq("followerId", currentUser._id).eq("followingId", args.followingId))
            .first();

        if(existing){
            //unfollow
            await ctx.db.delete(existing._id);
            await updateFollowCounts(ctx,currentUser._id,args.followingId,false)
        } else { //follow
            await ctx.db.insert("follows",{
                followerId: currentUser._id, followingId: args.followingId,
            })
            await updateFollowCounts(ctx,currentUser._id,args.followingId,true);

            //create a notification
            await ctx.db.insert("notfications",{
                receiverId: args.followingId,
                senderId: currentUser._id,
                type: "follow",
            });
        }
    }
})

async function updateFollowCounts(
    ctx: MutationCtx,
    followerId: Id<"users">,
    followingId:Id<"users">,
    isFollow:boolean
) {
    const follower = await ctx.db.get(followerId);
    const following = await ctx.db.get(followingId);

    if (follower && following) {
        await ctx.db.patch(followerId, {
            following: follower.following + (isFollow ? 1 : -1),
        });
        await ctx.db.patch(followingId,{
            followers: following.followers + (isFollow ? 1 : -1),
        });
    }
}

export const getFollowingUsers = query({
    handler: async (ctx) => {
        const currentUser = await getAuthenticatedUser(ctx);

        if (!currentUser) return [];

        const follows = await ctx.db
            .query("follows")
            .withIndex("by_follower", (q) => q.eq("followerId", currentUser._id))
            .collect();

        const followingUsers = await Promise.all(
            follows.map(async (follow) => {
                const user = await ctx.db.get(follow.followingId);
                return user;
            })
        );

        // Filter out any null users just in case
        return followingUsers.filter(user => user !== null);
    }
});

export const getFollowers = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        const follows = await ctx.db
            .query("follows")
            .withIndex("by_following", (q) => q.eq("followingId", args.userId))
            .collect();

        const followerUsers = await Promise.all(
            follows.map(async (follow) => {
                const user = await ctx.db.get(follow.followerId);
                return user;
            })
        );

        return followerUsers.filter(user => user !== null);
    }
});

export const getFollowing = query({
    args: { userId: v.id("users") },
    handler: async (ctx, args) => {
        const follows = await ctx.db
            .query("follows")
            .withIndex("by_follower", (q) => q.eq("followerId", args.userId))
            .collect();

        const followingUsers = await Promise.all(
            follows.map(async (follow) => {
                const user = await ctx.db.get(follow.followingId);
                return user;
            })
        );

        return followingUsers.filter(user => user !== null);
    }
});