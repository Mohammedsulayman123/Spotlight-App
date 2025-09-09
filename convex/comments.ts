import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthenticatedUser } from "./users";

export const getComments = query({
    args: { postId: v.id("posts") },
    handler: async (ctx, args) => {
        const comments = await ctx.db
            .query("comments")
            .withIndex("by_post", (q) => q.eq("postId", args.postId))
            .collect();

        // Get user data for each comment
        const commentsWithUser = await Promise.all(
            comments.map(async (comment) => {
                const user = await ctx.db.get(comment.userId);
                return {
                    ...comment,
                    user: {
                        fullname: user?.fullname,
                        image: user?.image,
                    },
                };
            })
        );

        return commentsWithUser;
    },
});

export const addComment = mutation({
    args: {
        content: v.string(),
        postId: v.id("posts"),
    },
    handler: async (ctx, args) => {
        const currentUser = await getAuthenticatedUser(ctx);

        if (!currentUser) {
            throw new Error("Unauthorized");
        }

        const post = await ctx.db.get(args.postId);
        if (!post) throw new Error("Post not found");

        // Create the comment
        await ctx.db.insert("comments", {
            userId: currentUser._id,
            postId: args.postId,
            content: args.content,
        });

        // Increment comment count on post
        await ctx.db.patch(args.postId, {
            comments: post.comments + 1,
        });

        // Create notification if it's not the user's own post
        if (currentUser._id !== post.userId) {
            await ctx.db.insert("notfications", {
                receiverId: post.userId,
                senderId: currentUser._id,
                type: "comment",
                postId: args.postId,
            });
        }
    },
}); 